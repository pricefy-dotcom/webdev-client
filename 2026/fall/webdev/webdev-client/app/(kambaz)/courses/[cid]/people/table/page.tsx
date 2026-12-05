"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PeopleTable from "../Table";
import * as client from "../../../client";

// 6.4.3.5: show only the users enrolled in this course
export default function PeopleTablePage() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const [users, setUsers] = useState<any[]>([]);
  const fetchUsers = async () => {
    if (!courseId) return;
    const users = await client.findUsersForCourse(courseId);
    setUsers(users);
  };
  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);
  return <PeopleTable users={users} fetchUsers={fetchUsers} />;
}
