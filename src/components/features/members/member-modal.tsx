'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { useAppStore } from '@/store/use-app-store';
import { useMembers } from '@/hooks/use-members';
import { Edit2, Trash2, Camera, X } from 'lucide-react';
import { MemberForm } from './member-form';
import { MemberDeleteDialog } from './member-delete-dialog';
import { useMemberMutations } from '@/hooks/use-member-mutations';
import { type Memory } from '../memories/memory-gallery';
import { MemberDetails } from './member-details';
import { MemberRelationships } from './member-relationships';
import Image from 'next/image';
import { toast } from 'sonner';

interface MemberModalProps {
  readOnly?: boolean;
}

export function MemberModal({ readOnly = false }: MemberModalProps) {
  const {
    isMemberModalOpen,
    setIsMemberModalOpen,
    selectedMemberId,
    setSelectedMemberId,
    isEditingMember,
    setIsEditingMember,
  } = useAppStore();
  const { members } = useMembers();
  const { createMember, updateMember, deleteMember, isSubmitting } =
    useMemberMutations();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMemberModalOpen(false);
        setIsEditingMember(false);
      }
    };
    if (isMemberModalOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMemberModalOpen, setIsMemberModalOpen, setIsEditingMember]);

  const member = selectedMemberId
    ? members.find((m) => m.id === selectedMemberId)
    : undefined;

  const handleClose = () => {
    setIsMemberModalOpen(false);
    setIsEditingMember(false);
  };

  const handleSubmit = async (data: any) => {
    if (member) {
      await updateMember(member.id, data);
    } else {
      await createMember(data);
    }
  };

  const handleDelete = async () => {
    if (member) {
      await deleteMember(member.id);
      setIsDeleteDialogOpen(false);
    }
  };

  // Calculate age
  const getAge = () => {
    if (!member?.birthDate) return null;
    const birth = new Date(member.birthDate);
    const end = member.deathDate ? new Date(member.deathDate) : new Date();
    return Math.floor(
      (end.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );
  };

  const age = getAge();
  const memories: Memory[] =
    (member as any)?.media?.filter((m: any) => m.type === 'image') || [];

  // Navigate to a related member
  const navigateToMember = (id: string) => {
    setSelectedMemberId(id);
  };

  // Mobile check for animation
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const drawerVariants = {
    hidden: {
      opacity: 0,
      x: isMobile ? 0 : '100%',
      y: isMobile ? '100%' : 0,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { type: 'spring', damping: 25, stiffness: 200 },
    },
    exit: {
      opacity: 0,
      x: isMobile ? 0 : '100%',
      y: isMobile ? '100%' : 0,
      transition: { type: 'tween', duration: 0.2 },
    },
  } satisfies Variants;

  return (
    <>
      <AnimatePresence>
        {isMemberModalOpen && (member || isEditingMember) && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm touch-none"
              onClick={handleClose}
            />

            {/* Drawer */}
            <motion.div
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-x-0 bottom-0 z-50 flex h-[min(90dvh,calc(100dvh-env(safe-area-inset-bottom)))] w-full flex-col overflow-hidden rounded-t-2xl border-border bg-background shadow-lg md:inset-x-auto md:right-0 md:top-0 md:h-dvh md:w-[520px] md:rounded-none md:border-l"
            >
              {/* ── Hero Header ── */}
              <div className="relative shrink-0 w-full bg-card border-b border-border">
                {/* Close Button */}
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 p-2 rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-background/80 transition-colors z-20 shadow-sm"
                >
                  <X className="w-5 h-5" />
                </button>

                {member && !isEditingMember ? (
                  <div className="flex flex-col">
                    {/* Big Photo Area */}
                    <div className="w-full h-48 sm:h-64 md:h-72 relative bg-secondary/50">
                      {member.imageUrl ? (
                        <Image
                          src={member.imageUrl}
                          alt={`${member.firstName} ${member.lastName}`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground/30">
                          <span className="text-7xl font-medium tracking-tight">
                            {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                          </span>
                        </div>
                      )}
                      
                      {/* Gradient overlay for text contrast */}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                      
                      {/* Action Buttons overlay */}
                      {!readOnly && (
                        <div className="absolute bottom-4 right-4 flex gap-2 z-20">
                          <button
                            onClick={() => setIsEditingMember(true)}
                            className="p-2.5 rounded-full bg-background/50 backdrop-blur-md text-foreground hover:bg-background/80 transition-colors shadow-sm"
                            aria-label="Edit member"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setIsDeleteDialogOpen(true)}
                            className="p-2.5 rounded-full bg-background/50 backdrop-blur-md text-destructive hover:bg-destructive/20 transition-colors shadow-sm"
                            aria-label="Delete member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Member Name & Meta (overlapping/just below) */}
                    <div className="px-6 pb-6 pt-2 relative z-10 -mt-12">
                      <h2 className="text-3xl font-semibold text-foreground truncate drop-shadow-sm">
                        {member.firstName} {member.lastName}
                      </h2>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {member.deathDate && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-background border border-border text-muted-foreground text-xs font-medium shadow-sm">
                            🕊 In Loving Memory
                          </span>
                        )}
                        {age !== null && (
                          <span className="text-xs text-muted-foreground ml-1">
                            {member.deathDate ? `Passed at ${age}` : `${age} years old`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 pt-16">
                    <h2 className="text-2xl font-semibold text-foreground">
                      {isEditingMember && member ? 'Edit Member' : 'Add New Member'}
                    </h2>
                  </div>
                )}
              </div>

              {/* ── Scrollable Content ── */}
              <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8 modal-scroll">
                {isEditingMember ? (
                  <div>
                    <MemberForm
                      member={member}
                      onSubmit={handleSubmit}
                      onCancel={handleClose}
                      isSubmitting={isSubmitting}
                    />
                  </div>
                ) : (
                  member && (
                    <div className="space-y-8">
                      {/* ── Bio ── */}
                      {member.bio ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <p className="text-[15px] leading-relaxed text-muted-foreground/90">
                            {member.bio}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground/50 italic">
                          No bio added yet
                          {!readOnly && (
                            <>
                              {' — '}
                              <button
                                onClick={() => setIsEditingMember(true)}
                                className="text-foreground underline font-medium"
                              >
                                add one
                              </button>
                            </>
                          )}
                        </p>
                      )}

                      {/* ── Details Grid ── */}
                      <MemberDetails member={member} />

                      {/* ── Relationships ── */}
                      <MemberRelationships
                        member={member}
                        members={members}
                        onNavigateToMember={navigateToMember}
                        readOnly={readOnly}
                        onAddRelationshipsClick={() => setIsEditingMember(true)}
                      />

                      {/* ── Memories Section ── */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-medium">Memories</h3>
                          {!readOnly && (
                            <div className="relative">
                              <input 
                                type="file" 
                                accept="image/*" 
                                multiple
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                                onChange={async (e) => {
                                  const files = Array.from(e.target.files || []);
                                  if (!files.length) return;
                                  
                                  const toastId = toast.loading(`Uploading ${files.length} photo(s)...`);
                                  try {
                                    for (const file of files) {
                                      const formData = new FormData();
                                      formData.append('file', file);
                                      formData.append('folder', 'family-tree/members');
                                      
                                      const res = await fetch('/api/upload', {
                                        method: 'POST',
                                        body: formData,
                                      });
                                      if (!res.ok) throw new Error('Failed to upload file');
                                      const data = await res.json();
                                      
                                      // create media record
                                      await fetch('/api/media', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                          url: data.url,
                                          memberId: member.id,
                                          type: 'image',
                                        })
                                      });
                                    }
                                    toast.success('Photos uploaded successfully', { id: toastId });
                                    // Refresh the page or refetch member data ideally
                                    window.location.reload(); 
                                  } catch (error) {
                                    console.error(error);
                                    toast.error('Failed to upload photos', { id: toastId });
                                  }
                                }}
                              />
                              <button className="text-sm px-3 py-1 bg-primary text-primary-foreground rounded-md shadow-sm hover:bg-primary/90 flex items-center gap-1">
                                <Camera className="w-3 h-3" />
                                Add Photos
                              </button>
                            </div>
                          )}
                        </div>
                        {memories.length > 0 ? (
                            <div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {memories.map((m: any) => (
                                  <div
                                    key={m.id}
                                    className="relative aspect-square rounded-lg overflow-hidden bg-muted shadow-sm group"
                                  >
                                    <Image
                                      src={m.url}
                                      alt={m.caption || ''}
                                      fill
                                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                      unoptimized
                                    />
                                    {!readOnly && (
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                        <button 
                                          className="text-xs px-2 py-1 bg-white/20 text-white hover:bg-white/40 rounded backdrop-blur-sm"
                                          onClick={async () => {
                                            if (!confirm('Make this the primary profile photo?')) return;
                                            try {
                                              await updateMember(member.id, { imageUrl: m.url });
                                              toast.success('Profile photo updated');
                                            } catch (_error) {
                                              toast.error('Failed to update profile photo');
                                            }
                                          }}
                                        >
                                          Set Primary
                                        </button>
                                        <button 
                                          className="text-xs px-2 py-1 bg-destructive/80 text-white hover:bg-destructive rounded backdrop-blur-sm"
                                          onClick={async () => {
                                            if (!confirm('Remove this photo?')) return;
                                            try {
                                              await fetch(`/api/media?id=${m.id}`, { method: 'DELETE' });
                                              toast.success('Photo removed');
                                              window.location.reload();
                                            } catch (_error) {
                                              toast.error('Failed to remove photo');
                                            }
                                          }}
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                        ) : (
                          <div className="text-center py-8">
                            <Camera className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground/50 italic">
                              No photos added yet
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {member && !readOnly && (
        <MemberDeleteDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          memberName={`${member.firstName} ${member.lastName}`}
        />
      )}
    </>
  );
}
