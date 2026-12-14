import * as React from 'react';
import { useReactFlow } from '@xyflow/react';
import { ZoomIn, ZoomOut, Maximize, Plus, Wrench, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/use-app-store';
import { ShareTreeButton } from './share-tree-button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TreeExportMenu } from './tree-export-menu';

interface TreeToolbarProps {
  readOnly?: boolean;
  treeId?: string;
  isPublic?: boolean;
  treeName?: string;
}

export function TreeToolbar({
  readOnly = false,
  treeId,
  isPublic = false,
  treeName = 'Family Tree',
}: TreeToolbarProps) {
  const { getNodes } = useReactFlow();
  const {
    setIsMemberModalOpen,
    setSelectedMemberId,
    setIsEditingMember,
    activeTreeId,
  } = useAppStore();
  const resolvedTreeId = treeId || activeTreeId || '';
  const queryClient = useQueryClient();

  const handleAdd = () => {
    setSelectedMemberId(null);
    setIsEditingMember(true);
    setIsMemberModalOpen(true);
  };

  const repairMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/trees/${resolvedTreeId}/repair`, {
        method: 'POST',
      });
      let _data;
      try {
        _data = await res.json();
      } catch {
        throw new Error('Server returned invalid response');
      }
      if (!res.ok) throw new Error(_data.message || 'Unknown error');
      return _data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tree', resolvedTreeId] });
    },
  });

  const handleRepair = () => {
    if (!resolvedTreeId) return;
    if (
      !window.confirm(
        'Run tree relationship repair? This will safely fix duplicates and sync parents.'
      )
    )
      return;

    toast.promise(repairMutation.mutateAsync(), {
      loading: 'Checking family relationships...',
      success: (data) => {
        if (!data?.repaired || data.repaired === 0) {
          return 'No relationship issues found.';
        }
        return `Repaired ${data.repaired} relationships successfully.`;
      },
      error: (err) =>
        `Unable to repair relationships: ${err.message || 'Please try again.'}`,
    });
  };

  return (
    <div data-toolbar className="flex flex-wrap items-center justify-end gap-2">
      {!readOnly && (
        <div className="archival-pill flex items-center gap-1.5 p-1.5 rounded-xl">
          <Button
            className="rounded-lg h-8 px-3.5 text-xs sm:text-sm shadow-xs"
            onClick={handleAdd}
            title="Add Member"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            <span className="font-medium">Add Member</span>
          </Button>

          <div className="h-5 w-px bg-border/80 mx-0.5" />

          <ShareTreeButton treeId={resolvedTreeId} isPublic={isPublic} />

          <TreeExportMenu
            treeName={treeName}
            getNodes={getNodes}
            className="rounded-lg h-8 w-8 hover:bg-accent"
          />

          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg h-8 w-8 hover:bg-accent"
            onClick={handleRepair}
            disabled={repairMutation.isPending}
            title="Repair Relationships"
            aria-label="Repair Relationships"
          >
            {repairMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <Wrench className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      )}

      {readOnly && (
        <div className="archival-pill flex items-center gap-1 p-1.5 rounded-xl">
          <TreeExportMenu
            treeName={treeName}
            getNodes={getNodes}
            className="rounded-lg h-8 w-8 hover:bg-accent"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Floating archival parchment zoom & fit dock (vertical on right edge for desktop,
 * compact horizontal bar at bottom-right for mobile).
 */
export function TreeZoomDock() {
  const { zoomIn, zoomOut, fitView, getNodes } = useReactFlow();

  const handleFitTree = () => {
    const treeNodes = getNodes().filter((node) => node.type !== 'generationLane');
    if (treeNodes.length > 0) {
      fitView({ nodes: treeNodes, duration: 500, padding: 0.16, maxZoom: 1 });
    }
  };

  return (
    <div
      data-toolbar
      className="react-flow__panel archival-pill absolute bottom-20 right-4 md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:right-4 z-20 flex flex-row md:flex-col items-center gap-1 p-1.5 rounded-full md:rounded-2xl print:hidden"
    >
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full md:rounded-xl h-8 w-8 hover:bg-accent"
        onClick={() => zoomIn({ duration: 250 })}
        title="Zoom In"
        aria-label="Zoom In"
      >
        <ZoomIn className="h-4 w-4 text-foreground/85" />
      </Button>
      <div className="w-px h-4 md:w-4 md:h-px bg-border/80" />
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full md:rounded-xl h-8 w-8 hover:bg-accent"
        onClick={() => zoomOut({ duration: 250 })}
        title="Zoom Out"
        aria-label="Zoom Out"
      >
        <ZoomOut className="h-4 w-4 text-foreground/85" />
      </Button>
      <div className="w-px h-4 md:w-4 md:h-px bg-border/80" />
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full md:rounded-xl h-8 w-8 hover:bg-accent"
        onClick={handleFitTree}
        title="Fit Tree"
        aria-label="Fit Tree"
      >
        <Maximize className="h-4 w-4 text-foreground/85" />
      </Button>
    </div>
  );
}
