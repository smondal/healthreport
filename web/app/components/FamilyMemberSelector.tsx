'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, Plus, Users, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  display_name: string;
  age?: number;
  is_primary?: boolean;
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
  const { token, isAuthenticated } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      if (token) {
        fetchFamilyMembers();
      } else {
        // Wait for token to be available
        const timer = setTimeout(() => {
          setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
      }
    } else {
      setLoading(false);
    }
  }, [token, isAuthenticated]);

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
      setLoading(true);
      setError(null);

      if (!token) {
        setError('Not authenticated');
        setLoading(false);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiUrl) throw new Error('NEXT_PUBLIC_API_URL not set');
      const response = await fetch(`${apiUrl}/api/v1/family-members`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        } else if (response.status === 404) {
          throw new Error('Family members endpoint not found.');
        }
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const familyMembers = data.family_members || [];

      console.log('Loaded family members:', familyMembers.length, familyMembers);

      if (familyMembers.length === 0) {
        setError('No family members found. Please go to the Family page to add family members.');
        return;
      }

      setMembers(familyMembers);

      // Auto-select primary member if not already selected
      if (familyMembers.length > 0 && !selectedMemberId) {
        const primaryMember = familyMembers.find((m: FamilyMember) => m.is_primary) || familyMembers[0];
        console.log('Auto-selected member:', primaryMember);
        setSelectedMember(primaryMember);
        onSelectMember(primaryMember.id);
      }
    } catch (err: any) {
      console.error('Failed to fetch family members:', err);
      setError(err.message || 'Failed to load family members');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-center">
        <p className="text-amber-800 dark:text-amber-300">Please log in to select a family member</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-4">
        <div className="animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
        <p className="text-slate-600 dark:text-slate-400">Loading family members...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-red-900 dark:text-red-300 font-medium">Error</p>
          <p className="text-red-800 dark:text-red-300 text-sm">{error}</p>
          <button
            onClick={() => fetchFamilyMembers()}
            className="mt-2 text-sm text-red-700 dark:text-red-400 hover:underline font-medium"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-center">
        <p className="text-blue-900 dark:text-blue-300">No family members found. Go to /family to add some.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between hover:border-indigo-500 dark:hover:border-indigo-600 transition"
      >
        <div className="flex items-center gap-3 flex-1">
          <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
          <div className="text-left">
            <p className="text-sm text-slate-600 dark:text-slate-400">Whose report?</p>
            <p className="font-medium text-slate-900 dark:text-white">
              {selectedMember?.name || 'Select member'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedMember?.display_name && `(${selectedMember.display_name})`}
              {selectedMember?.age && ` • ${selectedMember.age} years`}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-slate-400 transition flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl z-[9999]">
          <div className="max-h-64 overflow-y-auto">
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => {
                  setSelectedMember(member);
                  onSelectMember(member.id);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition border-b border-slate-100 dark:border-slate-700 last:border-b-0 flex items-center justify-between ${
                  selectedMember?.id === member.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/20'
                    : ''
                }`}
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {member.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {member.display_name}
                    {member.age && ` • ${member.age} years old`}
                  </p>
                </div>
                {selectedMember?.id === member.id && (
                  <div className="w-2 h-2 rounded-full bg-indigo-600 flex-shrink-0"></div>
                )}
              </button>
            ))}
          </div>

          {showAddButton && (
            <button className="w-full px-4 py-3 flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-medium border-t border-slate-100 dark:border-slate-700 transition">
              <Plus className="h-4 w-4" />
              Add Family Member
            </button>
          )}
        </div>
      )}
    </div>
  );
}
