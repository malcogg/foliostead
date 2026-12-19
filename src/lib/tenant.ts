import type { Row, Sql } from "./db";

export type TenantBrochure = {
  id: string;
  address: string;
  city: string;
  price: string;
  kind: string;
  status: "draft" | "live" | "archived";
};

export type TenantLead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  kind: string;
  showing: string;
  status: string;
  when: string;
  address: string;
};

export type TenantCompany = {
  name: string;
};

function text(row: Row | undefined, key: string) {
  const value = row?.[key];
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function whenLabel(value: unknown) {
  const date = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

/** Brochures owned by this Clerk user. Public sample rows have a null owner and stay out. */
export async function listBrochures(sql: Sql, clerkUserId: string): Promise<TenantBrochure[]> {
  const rows = await sql`
    select id, street_address, city, price, kind, status
    from brochure
    where clerk_user_id = ${clerkUserId}
    order by created_at desc
  `;
  return rows.map((row) => {
    const status = text(row, "status");
    return {
      id: text(row, "id"),
      address: text(row, "street_address"),
      city: text(row, "city"),
      price: text(row, "price"),
      kind: text(row, "kind"),
      status: status === "live" || status === "archived" ? status : "draft",
    };
  });
}

/** Leads on brochures owned by this Clerk user. Never returns another owner's rows. */
export async function listLeads(sql: Sql, clerkUserId: string): Promise<TenantLead[]> {
  const rows = await sql`
    select l.id, l.kind, l.name, l.email, l.phone, l.showing, l.status, l.created_at, b.street_address
    from lead l
    join brochure b on b.id = l.brochure_id
    where b.clerk_user_id = ${clerkUserId}
    order by l.created_at desc
  `;
  return rows.map((row) => ({
    id: text(row, "id"),
    name: text(row, "name"),
    email: text(row, "email"),
    phone: text(row, "phone"),
    kind: text(row, "kind"),
    showing: text(row, "showing"),
    status: text(row, "status"),
    when: whenLabel(row.created_at),
    address: text(row, "street_address"),
  }));
}

/** Company row for this Clerk user, or null when the workspace is still blank. */
export async function readCompany(sql: Sql, clerkUserId: string): Promise<TenantCompany | null> {
  const rows = await sql`
    select name
    from company
    where clerk_user_id = ${clerkUserId}
    limit 1
  `;
  const name = text(rows[0], "name");
  return name ? { name } : null;
}
