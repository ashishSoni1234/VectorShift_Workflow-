// draggableNode.js — styled chip for the toolbar

export const DraggableNode = ({ type, label, icon }) => {
  const onDragStart = (event) => {
    event.target.style.opacity = '0.7';
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({ nodeType: type })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragEnd = (event) => {
    event.target.style.opacity = '1';
  };

  return (
    <div
      className={`draggable-node ${type}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      {icon && <span className="node-icon">{icon}</span>}
      <span>{label}</span>
    </div>
  );
};