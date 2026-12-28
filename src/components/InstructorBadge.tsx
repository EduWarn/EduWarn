import React from 'react';
import { BadgeCheck } from 'lucide-react';

type InstructorBadgeProps = { className?: string };

const InstructorBadge: React.FC<InstructorBadgeProps> = ({ className = '' }) => (
  <span className={'inline-flex items-center gap-1.5 rounded-full border border-[#D8E3F4] bg-[#F2F6FC] px-2.5 py-1 text-xs font-semibold text-[#294C83] ' + className}>
    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
    EduWarn Instructor
  </span>
);

export default InstructorBadge;
