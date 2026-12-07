import { FaCheckCircle, FaPencilAlt, FaTrash } from "react-icons/fa";
import { BsPlus } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { useModulesStore } from "../../../store/modulesStore";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";
export default function ModuleControlButtons({
  moduleId,
}: {
  moduleId: string;
}) {
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const editModule = useModulesStore((state) => state.editModule);
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const onRemoveModule = async () => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  return (
    <div className="flex items-center gap-2">
      {isFaculty && (
        <>
          <FaPencilAlt
            className="cursor-pointer text-blue-600"
            onClick={() => editModule(moduleId)}
            title="Edit module"
          />
          <FaTrash
            className="cursor-pointer text-red-600"
            onClick={onRemoveModule}
            title="Delete module"
          />
        </>
      )}
      <FaCheckCircle className="text-green-600" />
      <BsPlus className="text-3xl" />
      <IoEllipsisVertical className="text-xl" />
    </div>
  );
}