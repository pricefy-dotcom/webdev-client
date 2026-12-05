"use client";
import { useEffect, useState } from "react";
import { FaUserCircle, FaCheck } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<any>({});
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);

  // 6.2.6.4: load the selected user whenever uid changes
  const fetchUser = async () => {
    if (!uid) return;
    const user = await client.findUserById(uid);
    setUser(user);
    setName(`${user.firstName} ${user.lastName}`);
  };
  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  // 6.2.6.5
  const deleteUser = async (uid: string) => {
    await client.deleteUser(uid);
    onClose();
  };
  // 6.2.6.6: split "First Last" on the first space
  const saveUser = async () => {
    const [firstName, ...rest] = name.split(" ");
    const updatedUser = { ...user, firstName, lastName: rest.join(" ") };
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };

  if (!uid) return null;
  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-50 w-80 overflow-y-auto border-s border-neutral-300 bg-white p-4 shadow-lg">
      <button
        type="button"
        id="wd-close-details"
        onClick={onClose}
        className="float-end text-2xl"
        aria-label="Close"
      >
        <IoCloseSharp />
      </button>
      <div className="text-center text-red-600">
        <FaUserCircle className="mx-auto mb-2 text-8xl" />
      </div>
      <hr className="my-3" />
      <div className="mb-3 flex items-center gap-2 text-2xl text-red-600">
        {!editing && (
          <>
            <span className="wd-name">
              {user.firstName} {user.lastName}
            </span>
            <FaPencil
              id="wd-edit"
              className="ms-auto cursor-pointer text-lg"
              onClick={() => setEditing(true)}
            />
          </>
        )}
        {editing && (
          <>
            <input
              className="wd-edit-name w-full rounded border border-neutral-300 px-2 py-1 text-base text-black"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveUser();
              }}
            />
            <FaCheck
              id="wd-save"
              className="ms-2 cursor-pointer text-lg"
              onClick={saveUser}
            />
          </>
        )}
      </div>
      <b>Roles:</b> <span className="wd-roles">{user.role}</span>
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b>{" "}
      <span className="wd-total-activity">{user.totalActivity}</span>
      <hr className="my-3" />
      <button
        type="button"
        id="wd-delete"
        onClick={() => deleteUser(uid)}
        className="float-end ms-2 rounded bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Delete
      </button>
      <button
        type="button"
        id="wd-cancel"
        onClick={onClose}
        className="float-end rounded bg-neutral-200 px-3 py-1.5 text-sm"
      >
        Cancel
      </button>
    </div>
  );
}
