'use client';

import * as React from 'react';
import {
  ReactFlow,
  applyNodeChanges,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
  type NodeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '@/store/use-app-store';
import { useFamilyTree } from '@/hooks/use-family-tree';
import { useTreeCollaboration } from '@/hooks/use-tree-collaboration';
import { MemberNode } from './member-node';
import { CoupleContainerNode } from './couple-container-node';
import { GenerationLaneNode } from './generation-lane-node';
import { FamilyJunctionNode } from './family-junction-node';
import { RelationshipEdgeMemo } from './relationship-edge';
import { TreeToolbar, TreeZoomDock } from './tree-toolbar';
import { Loader2, SaveAll, AlertTriangle, RefreshCw } from 'lucide-react';
import { TreeBackground } from './tree-background';
import { FloatingFamilyStats } from './floating-family-stats';
import { TreeSkeleton } from '@/components/ui/tree-skeleton';
import { useFamilyTreeRenderer } from './family-tree-renderer';
import { MemberSearch } from '@/components/features/members/member-search';
import { GenerationFilter } from '@/components/features/generations/generation-filter';
import { TreeVersionsDropdown } from './tree-versions-dropdown';
import { fetchJson } from '@/lib/fetcher';
import { useUserTrees } from '@/hooks/use-user-trees';
import { GlobalGlowController } from './global-glow-controller';
import {
  TreeRoutingProvider,
  repositionJunctionNodes,
} from './tree-routing-context';

const nodeTypes = {
  member: MemberNode,
  coupleContainer: CoupleContainerNode,
  generationLane: GenerationLaneNode,
  familyJunction: FamilyJunctionNode,
};

const edgeTypes = {
  relationship: RelationshipEdgeMemo,
};

function FamilyTreeCanvas() {
  const { fitView, getNodes } = useReactFlow();
  const activeTreeId = useAppStore((s) => s.activeTreeId);
  const selectedTreeVersionId = useAppStore((s) => s.selectedTreeVersionId);
  const setSelectedMemberId = useAppStore((s) => s.setSelectedMemberId);
  const setIsMemberModalOpen = useAppStore((s) => s.setIsMemberModalOpen);
  const setIsEditingMember = useAppStore((s) => s.setIsEditingMember);
  const queryClient = useQueryClient();
  const { userTrees } = useUserTrees();
  const activeTree = userTrees.find((tree) => tree.id === activeTreeId);
  const activeTreeName = activeTree?.name || 'Family Tree';

  const { isSyncing, hasConflict, pendingChanges } = useTreeCollaboration(
    activeTreeId,
    selectedTreeVersionId
  );

  const {
    members: treeMembers,
    allMembers,
    familyGraph,
    generations,
    isLoading,
    error,
    errorStatus,
    refetch,
  } = useFamilyTree(activeTreeId || undefined);

  const { nodes: rendererNodes, edges: rendererEdges } = useFamilyTreeRenderer(
    familyGraph,
    generations
  );

  const [nodes, setNodes] = useNodesState(rendererNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rendererEdges);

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

  const handleNodeDragStart = React.useCallback(() => {
    document.body.dataset.treeDragging = 'true';
  }, []);

  const handleNodeDragStop = React.useCallback(() => {
    delete document.body.dataset.treeDragging;
  }, []);

  React.useEffect(() => {
    return () => {
      delete document.body.dataset.treeDragging;
    };
  }, []);

  React.useEffect(() => {
    setNodes(rendererNodes);
    setEdges(rendererEdges);
  }, [rendererNodes, rendererEdges, setNodes, setEdges]);

  const fitTree = React.useCallback(
    (duration = 0) => {
      const treeNodes = getNodes().filter(
        (node) => node.type !== 'generationLane'
      );

      if (treeNodes.length > 0) {
        fitView({ nodes: treeNodes, duration, padding: 0.16, maxZoom: 1 });
      }
    },
    [fitView, getNodes]
  );

  // Wait for React Flow to measure the freshly-rendered cards, then fit only
  // visible family nodes. Generation labels are intentionally excluded so they
  // can never create excess margins or change the tree's layout.
  React.useEffect(() => {
    if (rendererNodes.length === 0) return;

    let secondFrame: number | undefined;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => fitTree());
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [rendererNodes, fitTree]);

  React.useEffect(() => {
    let frame: number | undefined;
    const handleResize = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => fitTree());
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [fitTree]);

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddFirstMember = () => {
    setSelectedMemberId(null);
    setIsEditingMember(true);
    setIsMemberModalOpen(true);
  };

  const handleCreateGeneration = async () => {
    if (!activeTreeId) return;
    const name = prompt('Enter first generation name (e.g. Founders):');
    if (!name) return;

    try {
      await fetchJson('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ treeId: activeTreeId, name }),
      });
      await queryClient.invalidateQueries({ queryKey: ['tree', activeTreeId] });
    } catch {
      console.error('Failed to create generation', error);
    }
  };

  if (!mounted || !activeTreeId) return null;

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <TreeSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="archival-paper-canvas w-full h-full flex items-center justify-center p-4">
        <div className="archival-card p-8 rounded-lg text-center max-w-md relative z-10">
          <h3 className="text-lg font-medium text-destructive mb-2">
            Error Loading Tree
          </h3>
          <p className="text-sm text-muted-foreground">{error}</p>
          {errorStatus ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Status {errorStatus}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 shadow-sm cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const isTreeEmpty = allMembers.length === 0;
  const isFilteredEmpty = !isTreeEmpty && treeMembers.length === 0;

  return (
    <div className="archival-paper-canvas w-full h-full flex flex-col relative overflow-hidden">
      {!isTreeEmpty && (
        <div
          data-toolbar
          className="w-full z-20 p-3 sm:p-4 pb-0 flex flex-col gap-2.5 pointer-events-none"
        >
          {/* Main Floating Archival Toolbar */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between w-full gap-2.5 pointer-events-auto">
            {/* Left Filter & Snapshot Pill */}
            <div className="archival-pill flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full xl:w-auto px-2.5 py-2 rounded-xl">
              <div className="flex-1 min-w-0">
                <MemberSearch />
              </div>
              <GenerationFilter />
              <div className="hidden lg:block h-5 w-px bg-border/70" />
              <div className="hidden sm:block">
                <FloatingFamilyStats
                  totalMembers={treeMembers.length}
                  generations={generations.length}
                />
              </div>
            </div>

            {/* Right Actions & Sync Cluster */}
            <div className="flex flex-wrap items-center gap-2 justify-between sm:justify-end pointer-events-auto">
              <div className="flex flex-wrap items-center gap-2">
                {hasConflict && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-destructive/10 text-destructive text-xs font-medium rounded-full border border-destructive/25 shadow-xs">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Conflict</span>
                  </div>
                )}
                {!hasConflict && pendingChanges.length > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-foreground text-xs font-medium rounded-full border border-border shadow-xs">
                    <SaveAll className="w-3.5 h-3.5" />
                    <span>{pendingChanges.length} Pending</span>
                  </div>
                )}
                {isSyncing && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-card/90 text-foreground text-xs font-medium rounded-full border border-border shadow-xs">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Syncing</span>
                  </div>
                )}
              </div>
              <TreeToolbar treeName={activeTreeName} />
            </div>
          </div>

          {/* Version Selector (docked cleanly below toolbar) */}
          <div className="flex justify-start xl:justify-end w-full pointer-events-auto">
            <TreeVersionsDropdown />
          </div>
        </div>
      )}

      <div className="flex-1 relative w-full h-full">
        <TreeRoutingProvider nodes={nodes} edges={edges}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeDragStart={handleNodeDragStart}
            onNodeDragStop={handleNodeDragStop}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={{
              padding: 0.16,
              maxZoom: 1,
              minZoom: 0.2,
              nodes: nodes.filter((node) => node.type !== 'generationLane'),
            }}
            minZoom={0.05}
            maxZoom={1.5}
            defaultEdgeOptions={{ zIndex: 0 }}
            elevateEdgesOnSelect={false}
            elevateNodesOnSelect={false}
            proOptions={{ hideAttribution: true }}
            onlyRenderVisibleElements={true}
          >
          <GlobalGlowController />
          <TreeBackground treeName={activeTreeName} />
          {!isTreeEmpty && <TreeZoomDock />}

          <AnimatePresence>
            {isTreeEmpty && (
              <motion.div
                key="tree-empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm pointer-events-none p-4"
              >
                <div className="archival-card rounded-lg p-8 max-w-md w-full text-center pointer-events-auto">
                  <div className="w-16 h-16 mx-auto bg-secondary rounded-full border border-border flex items-center justify-center mb-6">
                    <svg
                      className="w-8 h-8 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-serif font-semibold mb-3 tracking-tight">
                    Your family archive is empty
                  </h2>
                  <p className="text-sm text-muted-foreground mb-8">
                    Start building your family archive by adding the first member
                    or setting up a generation.
                  </p>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleCreateGeneration}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md text-sm font-medium transition-colors cursor-pointer"
                    >
                      Create Generation
                    </button>
                    <button
                      onClick={handleAddFirstMember}
                      className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 rounded-md text-sm font-medium transition-colors cursor-pointer border border-border/60"
                    >
                      Add First Member
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {isFilteredEmpty && (
              <motion.div
                key="tree-filter-empty"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none p-4"
              >
                <div className="archival-card rounded-lg px-5 py-4 text-center">
                  <h2 className="text-base font-serif font-semibold">
                    No members in selected generations
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Adjust the generation filter to show more of the tree.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </ReactFlow>
        </TreeRoutingProvider>
      </div>
    </div>
  );
}

export function FamilyTree() {
  return (
    <ReactFlowProvider>
      <FamilyTreeCanvas />
    </ReactFlowProvider>
  );
}
