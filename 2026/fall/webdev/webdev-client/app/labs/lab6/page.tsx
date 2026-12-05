import ConnectionStatus from "./Connection";
import Lab6Todos from "./Todos";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="p-4">
      <h2 className="text-2xl font-semibold">Lab 6</h2>
      <ConnectionStatus />
      <Lab6Todos />
    </div>
  );
}
