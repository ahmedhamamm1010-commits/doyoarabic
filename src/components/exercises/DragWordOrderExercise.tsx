import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { playPop } from '@/src/lib/audio/sounds';

interface SortableWordChipProps {
  id: string;
  word: string;
  disabled?: boolean;
}

const SortableWordChip: React.FC<SortableWordChipProps> = ({ id, word, disabled }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      {...attributes}
      {...listeners}
      className={[
        'font-en btn-3d inline-flex items-center gap-1.5 border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white px-4 py-2.5 text-base font-extrabold text-[#3C3C3C] touch-none dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white',
        isDragging ? 'border-[#1CB0F6] bg-[#DDF4FF] scale-105 dark:bg-[#12384D] dark:text-[#7AD7FF]' : 'hover:bg-[#F7F7F7] dark:hover:bg-[#223841]',
        disabled ? 'opacity-70 cursor-default' : 'cursor-grab active:cursor-grabbing',
      ].join(' ')}
    >
      <GripVertical className="h-4 w-4 text-[#AFAFAF] dark:text-[#E5EFF4]" />
      {word}
    </button>
  );
};

interface DragWordOrderProps {
  initialWords: string[];
  disabled: boolean;
  onChange: (sentence: string) => void;
}

export const DragWordOrderExercise: React.FC<DragWordOrderProps> = ({
  initialWords,
  disabled,
  onChange,
}) => {
  const [items, setItems] = useState(() =>
    initialWords.map((w, i) => ({ id: `w-${i}-${w}`, word: w }))
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    playPop();
    setItems((prev) => {
      const oldIdx = prev.findIndex((i) => i.id === active.id);
      const newIdx = prev.findIndex((i) => i.id === over.id);
      const next = arrayMove(prev, oldIdx, newIdx);
      onChange(next.map((n) => n.word).join(' '));
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">اسحب البطاقات لترتيب الجملة الإنجليزية بالترتيب الصحيح:</p>
      <div className="min-h-[96px] rounded-2xl border-2 border-dashed border-[#CFCFCF] bg-[#F7F7F7] p-4 dark:border-[#37464F] dark:bg-[#131F24]">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex flex-wrap justify-center gap-2.5" dir="ltr">
              {items.map((item) => (
                <SortableWordChip key={item.id} id={item.id} word={item.word} disabled={disabled} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};
