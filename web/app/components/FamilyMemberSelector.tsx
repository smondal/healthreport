'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, Plus, Users } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  display_name: string;
  age?: number;
}

interface FamilyMemberSelectorProps {
  onSelectMember: (memberId: string) => void;
  selectedMemberId?: string;
  showAddButton?: boolean;
}

export default function FamilyMemberSelector({
  onSelectMember,
  selectedMemberId,
  showAddButton = false,
}: FamilyMemberSelectorProps) {
  const { token } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  useEffect(() => {
    if (token) {
      fetchFamilyMembers();
    }
  }, [token]);

  useEffect(() => {
    if (selectedMemberId && members.length > 0) {
      const member = members.find((m) => m.id === selectedMemberId);
      if (member) {
        setSelectedMember(member);
      }
    }
  }, [selectedMemberId, members]);

  const fetchFamilyMembers = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/family-members`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMembers(data.family_members || []);
        // Auto-select first member (usually "self")
        if (data.family_members && data.family_members.length > 0 && !selectedMemberId) {
          const primaryMember = data.family_members.find((m: any) => m.is_primary) || data.family_members[0];
          setSelectedMember(primaryMember);
          onSelectMember(primaryMember.id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch family members:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between hover:border-indigo-500 dark:hover:border-indigo-600 transition"
      >
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <div className="text-left">
            <p className="text-sm text-slate-600 dark:text-slate-400">Whose report?</p>
            <p className="font-medium text-slate-900 dark:text-white">
              {selectedMember?.name || 'Select member'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50">
          <div className="max-h-64 overflow-y-auto">
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => {
                  setSelectedMember(member);
                  onSelectMember(member.id);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition border-b border-slate-100 dark:border-slate-700 last:border-b-0 ${
                  selectedMember?.id === member.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/20'
                    : ''
                }`}
              >
                <p className="font-medium text-slate-900 dark:text-white">
                  {member.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {member.display_name}
                  {member.age && ` • ${member.age} years old`}
                </p>
              </button>
            ))}
          </div>

          {showAddButton && (
            <button className="w-full px-4 py-3 flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-medium border-t border-slate-100 dark:border-slate-700">
              <Plus className="h-4 w-4" />
              Add Family Member
            </button>
          )}
        </div>
      )}
    </div>
  );
}
