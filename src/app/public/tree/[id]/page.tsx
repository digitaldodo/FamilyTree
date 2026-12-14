'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ReactFlow,
  applyNodeChanges,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
  type NodeChange,
} from '@xyflow/react';
import {
  TreeRoutingProvider,
  repositionJunctionNodes,
} from '@/components/features/tree/tree-routing-context';
import '@xyflow/react/dist/style.css';
import { MemberNode } from '@/components/features/tree/member-node';
import { RelationshipEdgeMemo } from '@/components/features/tree/relationship-edge';
import { GenerationLaneNode } from '@/components/features/tree/generation-lane-node';
import { FamilyJunctionNode } from '@/components/features/tree/family-junction-node';
import { TreeBackground } from '@/components/features/tree/tree-background';
import { Loader2, Library, Eye, LogIn, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogHeader } from '@/components/ui/dialog';
import { Calendar, MapPin, Briefcase, Heart, Users } from 'lucide-react';
import { MemberAvatar } from '@/components/features/members/member-avatar';
import Image from 'next/image';
import { GenealogyEngine } from '@/domain/inference/genealogy-engine';
import { useFamilyTreeRenderer } from '@/components/features/tree/family-tree-renderer';
import { TreeExportMenu } from '@/components/features/tree/tree-export-menu';
import { SmritiWordmark } from '@/components/brand/smriti-wordmark';
import { toast as _toast } from 'sonner';

import { CoupleContainerNode } from '@/components/features/tree/couple-container-node';

const nodeTypes = {
  member: MemberNode,
  generationLane: GenerationLaneNode,
  familyJunction: FamilyJunctionNode,
  coupleContainer: CoupleContainerNode,
};
const edgeTypes = { relationship: RelationshipEdgeMemo };

function PublicMemberModal({
  member,
  members,
  generations,
  isOpen,
  onClose,
}: {
  member: any;
  members: any[];
  generations: any[];
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!member) return null;

  const getAge = () => {
    if (!member.birthDate) return null;
    const birth = new Date(member.birthDate);
    const end = member.deathDate ? new Date(member.deathDate) : new Date();
    return Math.floor(
      (end.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );
  };

  const spouses = member.relationsFrom?.filter((r: any) => r.type === 'SPOUSE') || [];
  const parents = member.relationsTo?.filter((r: any) => r.type === 'PARENT') || [];
  const children = member.relationsFrom?.filter((r: any) => r.type === 'PARENT') || [];
  const siblings = [
    ...(member.relationsFrom?.filter((r: any) => r.type === 'SIBLING') || []),
    ...(member.relationsTo?.filter((r: any) => r.type === 'SIBLING') || []),
  ];
  const hasRelationships =
    spouses.length > 0 ||
    parents.length > 0 ||
    children.length > 0 ||
    siblings.length > 0;
  const age = getAge();

  const memories = member.media?.filter((m: any) => m.type === 'image') || [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl w-full p-0 overflow-hidden border-border bg-card">
        <DialogHeader className="sr-only">
          <DialogTitle>Member Profile</DialogTitle>
        </DialogHeader>
        {/* Compact Cover */}
        <div className="h-24 sm:h-28 bg-muted relative overflow-hidden">
          {member.coverImage && (
            <Image
              src={member.coverImage}
              alt=""
              fill
              className="w-full h-full object-cover"
              unoptimized
            />
          )}
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3 z-10">
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-3 border-card overflow-hidden bg-muted flex items-center justify-center shadow-lg shrink-0 relative">
              <MemberAvatar
                imageUrl={member.imageUrl}
                firstName={member.firstName}
                lastName={member.lastName}
                gender={member.gender}
                fallbackSize={32}
              />
            </div>
            <div className="flex-1 min-w-0 pb-0.5">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#FAF3E3] truncate leading-tight">
                {member.firstName} {member.lastName}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-sm text-xs font-medium text-[#FAF3E3]">
                  {generations.find((g: any) => g.id === member.generationId)
                    ?.name || 'Unnamed Generation'}
                </span>
                {member.deathDate && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/90 backdrop-blur-sm text-xs font-medium text-secondary-foreground">
                    🕊 In Loving Memory
                  </span>
                )}
                {member.occupation && (
                  <span className="text-xs text-[#FAF3E3]/80 truncate">
                    {member.occupation}
                  </span>
                )}
                {age !== null && (
                  <span className="text-xs text-[#FAF3E3]/80">
                    {member.deathDate
                      ? `Age at Passing ${age} years`
                      : `${age} years old`}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 py-4 max-h-[55vh] sm:max-h-[60vh] overflow-y-auto space-y-5">
          {/* Bio */}
          {member.bio && (
            <div>
              <p className="text-sm leading-relaxed text-muted-foreground italic border-l-2 border-primary/30 pl-3">
                {member.bio}
              </p>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3">
            {member.birthDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">Born:</span>
                <span className="font-medium">
                  {new Date(member.birthDate).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}
            {member.deathDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">Date of Death:</span>
                <span className="font-medium">
                  {new Date(member.deathDate).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}
            {member.address && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{member.address}</span>
              </div>
            )}
            {member.occupation && (
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{member.occupation}</span>
              </div>
            )}
          </div>

          {/* Relationships */}
          {hasRelationships && (
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                Family
              </h4>
              <div className="flex flex-wrap gap-2">
                {parents.map((r: any) => {
                  const p = members.find((m: any) => m.id === r.fromId);
                  return (
                    p && (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20 hover:bg-primary/20 transition-colors cursor-default"
                      >
                        <Users className="w-3 h-3" />
                        Parent: {p.firstName}
                      </span>
                    )
                  );
                })}
                {spouses.map((r: any) => {
                  const s = members.find((m: any) => m.id === r.toId);
                  return (
                    s && (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-foreground text-xs font-medium border border-border hover:bg-accent transition-colors cursor-default"
                      >
                        <Heart className="w-3 h-3" />
                        Spouse: {s.firstName}
                      </span>
                    )
                  );
                })}
                {children.map((r: any) => {
                  const c = members.find((m: any) => m.id === r.toId);
                  return (
                    c && (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium border border-border hover:bg-secondary/80 transition-colors cursor-default"
                      >
                        <Users className="w-3 h-3" />
                        Child: {c.firstName}
                      </span>
                    )
                  );
                })}
                {siblings.map((r: any) => {
                  const sibId = r.fromId === member.id ? r.toId : r.fromId;
                  const sib = members.find((m: any) => m.id === sibId);
                  return (
                    sib && (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-medium border border-border hover:bg-muted/80 transition-colors cursor-default"
                      >
                        <Users className="w-3 h-3" />
                        Sibling: {sib.firstName}
                      </span>
                    )
                  );
                })}
              </div>
            </div>
          )}

          {/* Memories Preview */}
          {memories.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                Memories
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {memories.slice(0, 6).map((m: any) => (
                  <div
                    key={m.id}
                    className="relative aspect-square rounded-xl overflow-hidden bg-muted"
                  >
                    <Image
                      src={m.url}
                      alt={m.caption || ''}
                      fill
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PublicTreeToolbar({ treeName }: { treeName: string }) {
  const { zoomIn, zoomOut, fitView, getNodes } = useReactFlow();

  return (
    <div
      data-toolbar
      className="react-flow__panel absolute bottom-5 right-5 z-20 flex flex-col sm:flex-row items-end sm:items-center gap-3 print:hidden"
    >
      <div className="archival-pill flex items-center gap-1 p-1.5 rounded-full sm:rounded-xl">
        <TreeExportMenu
          treeName={treeName}
          getNodes={getNodes}
          className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-accent text-foreground/85 transition-colors cursor-pointer"
        />
        <div className="h-4 w-px bg-border/80 mx-0.5" />
        <button
          className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-accent text-foreground/85 transition-colors cursor-pointer"
          onClick={() => zoomIn({ duration: 300 })}
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-accent text-foreground/85 transition-colors cursor-pointer"
          onClick={() => zoomOut({ duration: 300 })}
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-accent text-foreground/85 transition-colors cursor-pointer"
          onClick={() => {
            const treeNodes = getNodes().filter(
              (node) => node.type !== 'generationLane'
            );
            if (treeNodes.length > 0) {
              fitView({
                nodes: treeNodes,
                duration: 500,
                padding: 0.16,
                maxZoom: 1,
              });
            }
          }}
          title="Fit Tree"
          aria-label="Fit Tree"
        >
          <Maximize className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function PublicTreeCanvas({ treeData }: { treeData: any }) {
  const familyGraph = React.useMemo(() => {
    return GenealogyEngine.buildFamilyGraph({
      treeId: treeData.id || '',
      members: treeData.members || [],
      generations: treeData.generations || [],
    });
  }, [treeData.id, treeData.members, treeData.generations]);

  const { nodes: rendererNodes, edges: rendererEdges } = useFamilyTreeRenderer(
    familyGraph,
    treeData.generations || [],
    true
  );

  const [nodes, setNodes] = useNodesState(rendererNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rendererEdges);
  const [selectedMember, setSelectedMember] = React.useState<any>(null);

  const handleNodesChange = React.useCallback(
    (changes: NodeChange[]) => {
      const hasPositionUpdate = changes.some((c) => c.type === 'position');
      setNodes((currentNodes) => {
        const updated = applyNodeChanges(changes, currentNodes);
        return hasPositionUpdate ? repositionJunctionNodes(updated) : updated;
      });
    },
    [setNodes]
  );

  React.useEffect(() => {
    setNodes(rendererNodes);
    setEdges(rendererEdges);
  }, [rendererNodes, rendererEdges, setNodes, setEdges]);

  const handleNodeClick = React.useCallback(
    (_: any, node: any) => {
      const member = treeData.members?.find((m: any) => m.id === node.id);
      if (member) setSelectedMember(member);
    },
    [treeData.members]
  );

  return (
    <>
      <TreeRoutingProvider nodes={nodes} edges={edges}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{
            padding: 0.16,
            maxZoom: 1,
            nodes: nodes.filter((node) => node.type !== 'generationLane'),
          }}
          minZoom={0.1}
          maxZoom={2}
          defaultEdgeOptions={{ zIndex: 0 }}
          elevateEdgesOnSelect={false}
          elevateNodesOnSelect={false}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
        >
          <TreeBackground treeName={treeData.name} />
          <PublicTreeToolbar treeName={treeData.name || 'family-tree'} />
        </ReactFlow>
      </TreeRoutingProvider>

      <PublicMemberModal
        member={selectedMember}
        members={treeData.members || []}
        generations={treeData.generations || []}
        isOpen={!!selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </>
  );
}

export default function PublicTreePage() {
  const params = useParams();
  const id = params?.id as string;
  const [treeData, setTreeData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/trees/${id}/public`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setTreeData(data.data);
        } else {
          setError(data.message || 'Tree not found');
        }
      })
      .catch(() => setError('Failed to load tree'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="archival-paper-canvas min-h-screen flex items-center justify-center">
        <div className="relative z-10 flex flex-col items-center gap-4 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Loading shared family tree...</p>
        </div>
      </div>
    );
  }

  if (error || !treeData) {
    return (
      <div className="archival-paper-canvas min-h-screen flex items-center justify-center p-4">
        <div className="archival-card relative z-10 text-center p-8 max-w-md rounded-xl">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary border border-border flex items-center justify-center">
            <Library className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-serif font-semibold mb-2">
            Tree not found
          </h2>
          <p className="text-muted-foreground mb-6">
            This family tree doesn&apos;t exist or isn&apos;t shared publicly.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
          >
            <LogIn className="w-4 h-4" />
            Sign in to Smriti
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Archival Public Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-2.5 bg-card/90 backdrop-blur-md border-b border-border shadow-xs z-50">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link
            href="/"
            aria-label="Smriti Home"
            className="inline-flex items-center py-0.5 shrink-0 rounded-md focus-ring"
          >
            <SmritiWordmark size="sm" showStroke />
          </Link>
          <div className="h-4 w-px bg-border shrink-0" />
          <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
            <Eye className="w-4 h-4 text-muted-foreground hidden sm:block shrink-0" />
            <span className="text-muted-foreground truncate max-w-[140px] sm:max-w-none">
              Viewing{' '}
              <span className="font-semibold text-foreground">
                {treeData.name}
              </span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-secondary text-foreground border border-border text-[10px] font-semibold uppercase tracking-widest hidden sm:inline-block shrink-0">
              Shared
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div id="public-tree-actions" className="flex items-center gap-2" />

          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold shadow-sm hover:bg-primary/90 transition-all"
          >
            Create Your Own
          </Link>
        </div>
      </header>

      {/* Tree Canvas */}
      <div className="archival-paper-canvas flex-1 relative">
        <ReactFlowProvider>
          <PublicTreeCanvas treeData={treeData} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}
