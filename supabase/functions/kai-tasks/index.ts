import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const FIXED_WORKSPACE_ID = "ca116272-0332-46f8-8de5-25df2e91fb3a";
const FIXED_PROJECT_ID = "7be5a4a6-88b3-4707-90d4-56f7eedf1102";
const OWNER_USER_ID = "eff55cc9-b4d1-47a4-98b3-dcdb587f4d95";

const MAX_BODY_BYTES = 32 * 1024;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_STATUSES = new Set(["Pending", "In Progress", "Completed"]);
const VALID_PRIORITIES = new Set(["High", "Medium", "Normal"]);

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

async function authenticateRequest(
  req: Request,
  supabaseUrl: string,
  anonKey: string,
): Promise<{ ok: true; actor: string } | { ok: false; status: number; error: string }> {
  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Missing Bearer authorization" };
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return { ok: false, status: 401, error: "Empty Bearer token" };
  }

  // 1. Dedicated scoped machine token (stored in Supabase Edge Function secrets)
  const expectedToken = Deno.env.get("KAI_HUB_TOKEN")?.trim();
  if (expectedToken && timingSafeEqual(token, expectedToken)) {
    return { ok: true, actor: "kai-machine-token" };
  }

  // 2. Short-lived Supabase Auth JWT belonging to the workspace owner
  if (anonKey) {
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await authClient.auth.getUser(token);
    if (!error && data?.user?.id === OWNER_USER_ID) {
      return { ok: true, actor: "owner-jwt" };
    }
  }

  return { ok: false, status: 401, error: "Unauthorized" };
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed. Use POST." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration unavailable" }, 500);
  }

  const auth = await authenticateRequest(req, supabaseUrl, anonKey);
  if (!auth.ok) {
    return jsonResponse({ error: auth.error }, auth.status);
  }

  const rawBody = await req.text();
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Payload too large" }, 413);
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody || "{}");
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400);
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return jsonResponse({ error: "Payload must be a JSON object" }, 400);
  }

  // Enforce fixed workspace & project scope server-side
  if (payload.workspace_id !== undefined && payload.workspace_id !== FIXED_WORKSPACE_ID) {
    return jsonResponse({ error: "Forbidden: workspace_id out of scope" }, 403);
  }
  if (payload.project_id !== undefined && payload.project_id !== FIXED_PROJECT_ID) {
    return jsonResponse({ error: "Forbidden: project_id out of scope" }, 403);
  }

  const action = typeof payload.action === "string" ? payload.action : "";
  const db = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  switch (action) {
    case "get_project": {
      const { data, error } = await db
        .from("projects")
        .select("id, workspace_id, title, slug, status, category, description, metadata, created_at, updated_at")
        .eq("id", FIXED_PROJECT_ID)
        .eq("workspace_id", FIXED_WORKSPACE_ID)
        .single();
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ project: data });
    }

    case "list_milestones": {
      const { data, error } = await db
        .from("milestones")
        .select("id, title, status, target_date, description, created_at, updated_at")
        .eq("project_id", FIXED_PROJECT_ID)
        .eq("workspace_id", FIXED_WORKSPACE_ID)
        .order("target_date", { ascending: true });
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ milestones: data ?? [] });
    }

    case "list_tasks": {
      let q = db
        .from("tasks")
        .select("id, title, status, priority, due_date, milestone_id, description, created_at, updated_at")
        .eq("project_id", FIXED_PROJECT_ID)
        .eq("workspace_id", FIXED_WORKSPACE_ID)
        .order("due_date", { ascending: true });

      if (payload.status !== undefined) {
        if (typeof payload.status !== "string" || !VALID_STATUSES.has(payload.status)) {
          return jsonResponse({ error: "Invalid status filter" }, 400);
        }
        q = q.eq("status", payload.status);
      }

      const { data, error } = await q;
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ tasks: data ?? [] });
    }

    case "get_task": {
      const taskId = typeof payload.task_id === "string" ? payload.task_id : "";
      if (!UUID_RE.test(taskId)) {
        return jsonResponse({ error: "Invalid task_id UUID" }, 400);
      }
      const { data, error } = await db
        .from("tasks")
        .select("id, title, status, priority, due_date, milestone_id, description, created_at, updated_at")
        .eq("id", taskId)
        .eq("project_id", FIXED_PROJECT_ID)
        .eq("workspace_id", FIXED_WORKSPACE_ID)
        .maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 500);
      if (!data) return jsonResponse({ error: "Task not found in KAI project" }, 404);
      return jsonResponse({ task: data });
    }

    case "create_task": {
      const title = typeof payload.title === "string" ? payload.title.trim() : "";
      if (!title || title.length > 200) {
        return jsonResponse({ error: "title must be 1..200 chars" }, 400);
      }
      const priority = typeof payload.priority === "string" ? payload.priority : "Normal";
      if (!VALID_PRIORITIES.has(priority)) {
        return jsonResponse({ error: "priority must be High, Medium, or Normal" }, 400);
      }
      const status = typeof payload.status === "string" ? payload.status : "Pending";
      if (!VALID_STATUSES.has(status)) {
        return jsonResponse({ error: "status must be Pending, In Progress, or Completed" }, 400);
      }
      const dueDate = typeof payload.due_date === "string" ? payload.due_date.trim() : "";
      if (!DATE_RE.test(dueDate)) {
        return jsonResponse({ error: "due_date must be YYYY-MM-DD" }, 400);
      }
      const description = typeof payload.description === "string" ? payload.description.trim() : "";
      if (description.length > 4000) {
        return jsonResponse({ error: "description exceeds 4000 chars" }, 400);
      }

      let milestoneId: string | null = null;
      if (payload.milestone_id !== undefined && payload.milestone_id !== null && payload.milestone_id !== "") {
        if (typeof payload.milestone_id !== "string" || !UUID_RE.test(payload.milestone_id)) {
          return jsonResponse({ error: "Invalid milestone_id UUID" }, 400);
        }
        const { data: ms } = await db
          .from("milestones")
          .select("id")
          .eq("id", payload.milestone_id)
          .eq("project_id", FIXED_PROJECT_ID)
          .eq("workspace_id", FIXED_WORKSPACE_ID)
          .maybeSingle();
        if (!ms) {
          return jsonResponse({ error: "milestone_id not found in KAI project" }, 400);
        }
        milestoneId = ms.id;
      }

      const { data, error } = await db
        .from("tasks")
        .insert({
          workspace_id: FIXED_WORKSPACE_ID,
          project_id: FIXED_PROJECT_ID,
          milestone_id: milestoneId,
          title,
          priority,
          status,
          due_date: dueDate,
          description,
          created_by: OWNER_USER_ID,
        })
        .select("id, title, status, priority, due_date, milestone_id, description, created_at")
        .single();

      if (error) return jsonResponse({ error: error.message }, 500);

      await db.from("activity_logs").insert({
        workspace_id: FIXED_WORKSPACE_ID,
        user_id: OWNER_USER_ID,
        actor_role: "KAI",
        action: `Created task "${data.title}"`,
        entity_type: "task",
        entity_id: data.id,
        project_id: FIXED_PROJECT_ID,
        category: "Planning",
        metadata: { source: "kai-tasks", actor: auth.actor },
      });

      return jsonResponse({ task: data }, 201);
    }

    case "update_task": {
      const taskId = typeof payload.task_id === "string" ? payload.task_id : "";
      if (!UUID_RE.test(taskId)) {
        return jsonResponse({ error: "Invalid task_id UUID" }, 400);
      }

      const updates: Record<string, unknown> = {};
      if (payload.title !== undefined) {
        if (typeof payload.title !== "string" || !payload.title.trim() || payload.title.trim().length > 200) {
          return jsonResponse({ error: "title must be 1..200 chars" }, 400);
        }
        updates.title = payload.title.trim();
      }
      if (payload.priority !== undefined) {
        if (typeof payload.priority !== "string" || !VALID_PRIORITIES.has(payload.priority)) {
          return jsonResponse({ error: "priority must be High, Medium, or Normal" }, 400);
        }
        updates.priority = payload.priority;
      }
      if (payload.status !== undefined) {
        if (typeof payload.status !== "string" || !VALID_STATUSES.has(payload.status)) {
          return jsonResponse({ error: "status must be Pending, In Progress, or Completed" }, 400);
        }
        updates.status = payload.status;
      }
      if (payload.due_date !== undefined) {
        if (typeof payload.due_date !== "string" || !DATE_RE.test(payload.due_date.trim())) {
          return jsonResponse({ error: "due_date must be YYYY-MM-DD" }, 400);
        }
        updates.due_date = payload.due_date.trim();
      }
      if (payload.description !== undefined) {
        if (typeof payload.description !== "string" || payload.description.trim().length > 4000) {
          return jsonResponse({ error: "description must be <= 4000 chars" }, 400);
        }
        updates.description = payload.description.trim();
      }
      if (payload.milestone_id !== undefined) {
        if (payload.milestone_id === null || payload.milestone_id === "") {
          updates.milestone_id = null;
        } else {
          if (typeof payload.milestone_id !== "string" || !UUID_RE.test(payload.milestone_id)) {
            return jsonResponse({ error: "Invalid milestone_id UUID" }, 400);
          }
          const { data: ms } = await db
            .from("milestones")
            .select("id")
            .eq("id", payload.milestone_id)
            .eq("project_id", FIXED_PROJECT_ID)
            .eq("workspace_id", FIXED_WORKSPACE_ID)
            .maybeSingle();
          if (!ms) {
            return jsonResponse({ error: "milestone_id not found in KAI project" }, 400);
          }
          updates.milestone_id = ms.id;
        }
      }

      if (Object.keys(updates).length === 0) {
        return jsonResponse({ error: "No updatable fields provided" }, 400);
      }

      const { data, error } = await db
        .from("tasks")
        .update(updates)
        .eq("id", taskId)
        .eq("project_id", FIXED_PROJECT_ID)
        .eq("workspace_id", FIXED_WORKSPACE_ID)
        .select("id, title, status, priority, due_date, milestone_id, description, updated_at")
        .maybeSingle();

      if (error) return jsonResponse({ error: error.message }, 500);
      if (!data) return jsonResponse({ error: "Task not found in KAI project" }, 404);

      await db.from("activity_logs").insert({
        workspace_id: FIXED_WORKSPACE_ID,
        user_id: OWNER_USER_ID,
        actor_role: "KAI",
        action: `Updated task "${data.title}" (${Object.keys(updates).join(", ")})`,
        entity_type: "task",
        entity_id: data.id,
        project_id: FIXED_PROJECT_ID,
        category: "Planning",
        metadata: { source: "kai-tasks", actor: auth.actor, fields: Object.keys(updates) },
      });

      return jsonResponse({ task: data });
    }

    default:
      return jsonResponse({ error: "Invalid action" }, 400);
  }
});

