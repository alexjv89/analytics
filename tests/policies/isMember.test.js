import isMember from "@/policies/isMember"
import { auth } from "@/auth"
import { getDB } from "@/database"
import { redirect } from "next/navigation"

jest.mock("@/auth", () => ({ auth: jest.fn() }))

const db = {
  Members: { findOne: jest.fn() },
  Projects: { findOne: jest.fn() },
}
jest.mock("@/database", () => ({ getDB: jest.fn() }))

// redirect() throws in Next.js, so the policy stops there.
jest.mock("next/navigation", () => ({
  redirect: jest.fn(() => { throw new Error("NEXT_REDIRECT") }),
}))

describe("isMember", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getDB.mockReturnValue(db)
  })

  it("redirects to /login when there is no session", async () => {
    auth.mockResolvedValue(null)

    await expect(isMember({ params: { o_id: "p1" } })).rejects.toThrow("NEXT_REDIRECT")
    expect(redirect).toHaveBeenCalledWith("/login")
    expect(db.Members.findOne).not.toHaveBeenCalled()
  })

  it("throws when the user is not a member of the project", async () => {
    auth.mockResolvedValue({ user: { id: "u1" } })
    db.Members.findOne.mockResolvedValue(null)

    await expect(isMember({ params: { o_id: "p1" } })).rejects.toThrow("Unauthorized - Not a member of this project")
    expect(db.Members.findOne).toHaveBeenCalledWith({ where: { user: "u1", project: "p1" }, raw: true })
  })

  it("throws when the project does not exist", async () => {
    auth.mockResolvedValue({ user: { id: "u1" } })
    db.Members.findOne.mockResolvedValue({ id: "m1", user: "u1", project: "p1" })
    db.Projects.findOne.mockResolvedValue(null)

    await expect(isMember({ params: { o_id: "p1" } })).rejects.toThrow("Organization not found")
  })

  it("returns the session, project and membership for a member", async () => {
    const session = { user: { id: "u1" } }
    const membership = { id: "m1", user: "u1", project: "p1" }
    const project = { id: "p1", name: "Test project" }
    auth.mockResolvedValue(session)
    db.Members.findOne.mockResolvedValue(membership)
    db.Projects.findOne.mockResolvedValue(project)

    await expect(isMember({ params: { o_id: "p1" } })).resolves.toEqual({ session, project, membership })
  })
})
