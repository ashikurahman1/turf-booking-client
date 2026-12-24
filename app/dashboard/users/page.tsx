"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Paginated, Role, User } from "@/lib/types";
import { EmptyState, ErrorState, Loading, Notice, PageHead, Pager } from "@/components/ui";

const ROLE_NAMES: Record<Role, string> = { USER: "Player", OWNER: "Turf owner", ADMIN: "Admin" };
const ROLES = Object.keys(ROLE_NAMES) as Role[];

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const [data, setData] = useState<Paginated<User> | null>(null);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page), limit: "10", search: search.trim(), role });
    try {
      setData(await api<Paginated<User>>(`/users?${query}`));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [page, search, role]);

  // Wait until typing pauses, so each key press does not send a request.
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function update(id: string, path: "role" | "block", body: object) {
    setProblem("");
    try {
      await api(`/users/${id}/${path}`, { method: "PATCH", body });
      await load();
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  return (
    <>
      <PageHead title="Users" hint={data ? `${data.meta.total} found` : undefined} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Search by name or email"
          maxLength={100}
          placeholder="Name or email"
          className="field sm:max-w-xs"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          aria-label="Role"
          className="field sm:w-44"
        >
          <option value="">Every role</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_NAMES[r]}
            </option>
          ))}
        </select>
      </div>
      {problem && (
        <div className="mb-4">
          <Notice>{problem}</Notice>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <EmptyState title="Nobody matches" hint="Try another name, email or role." />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Access</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => {
                  const self = u.id === me?.id; // admins cannot change or block themselves
                  return (
                    <tr key={u.id}>
                      <td>
                        <span className="font-semibold">
                          {u.name}
                          {self && " (you)"}
                        </span>
                        <br />
                        <span className="text-muted">{u.email}</span>
                      </td>
                      <td>
                        <select
                          value={u.role}
                          disabled={self}
                          onChange={(e) => update(u.id, "role", { role: e.target.value })}
                          aria-label={`Role of ${u.name}`}
                          className="min-h-9 rounded-lg border bg-white px-2 disabled:opacity-60"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_NAMES[r]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={u.isBlocked ? "font-semibold text-foul" : ""}>
                        {u.isBlocked ? "Blocked" : "Allowed"}
                      </td>
                      <td className="text-right">
                        {!self && (
                          <button
                            onClick={() => update(u.id, "block", { isBlocked: !u.isBlocked })}
                            className={`btn-small ${u.isBlocked ? "" : "text-foul"}`}
                          >
                            {u.isBlocked ? "Unblock" : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pager page={data.meta.page} totalPages={data.meta.totalPages} onPage={setPage} />
        </>
      )}
    </>
  );
}
