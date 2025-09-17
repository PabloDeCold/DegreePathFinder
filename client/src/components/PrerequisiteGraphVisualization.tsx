import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, ZoomIn, ZoomOut, RotateCcw, Filter, Info, ChevronRight, AlertTriangle, CheckCircle, Clock, Target } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Course } from "@shared/schema";

// Prerequisite Graph Types based on storage implementation
interface PrerequisiteGraphNode {
  courseId: string;
  courseCode: string;
  title: string;
  level: number;
  department?: string;
  creditHours?: number;
  status?: 'completed' | 'in_progress' | 'available' | 'locked';
}

interface PrerequisiteGraphEdge {
  fromCourseId: string;
  toCourseId: string;
  relationshipType: 'prerequisite' | 'corequisite' | 'recommended';
  strength: 'required' | 'recommended' | 'suggested';
  minimumGrade?: string;
}

interface PrerequisiteGraph {
  nodes: PrerequisiteGraphNode[];
  edges: PrerequisiteGraphEdge[];
}

interface PrerequisiteGraphVisualizationProps {
  courseId: string;
  student?: any;
  enrollments?: any[];
  completedCourses?: string[];
  onCourseClick?: (course: PrerequisiteGraphNode) => void;
  className?: string;
}

// Graph layout and visualization utilities
const calculateNodePosition = (node: PrerequisiteGraphNode, index: number, level: number, nodesPerLevel: number) => {
  const levelHeight = 120;
  const nodeWidth = 200;
  const nodeSpacing = 40;
  
  const totalWidth = (nodesPerLevel * nodeWidth) + ((nodesPerLevel - 1) * nodeSpacing);
  const startX = -totalWidth / 2;
  
  return {
    x: startX + (index * (nodeWidth + nodeSpacing)) + (nodeWidth / 2),
    y: -level * levelHeight,
    width: nodeWidth,
    height: 80
  };
};

const getNodeColor = (status: string = 'available') => {
  const colors = {
    completed: 'hsl(142 76% 50%)', // Success green
    in_progress: 'hsl(38 100% 55%)', // Warning orange  
    available: 'hsl(217 100% 24%)', // Primary blue
    locked: 'hsl(0 0% 60%)' // Muted gray
  };
  return colors[status as keyof typeof colors] || colors.available;
};

const getNodeBorderColor = (status: string = 'available') => {
  const colors = {
    completed: 'hsl(142 76% 40%)',
    in_progress: 'hsl(38 100% 45%)', 
    available: 'hsl(217 100% 34%)',
    locked: 'hsl(0 0% 50%)'
  };
  return colors[status as keyof typeof colors] || colors.available;
};

const getStatusIcon = (status: string = 'available') => {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'in_progress':
      return <Clock className="w-4 h-4 text-orange-600" />;
    case 'locked':
      return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    default:
      return <Target className="w-4 h-4 text-blue-600" />;
  }
};

export default function PrerequisiteGraphVisualization({
  courseId,
  student,
  enrollments = [],
  completedCourses = [],
  onCourseClick,
  className
}: PrerequisiteGraphVisualizationProps) {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [filterOpen, setFilterOpen] = useState(false);
  const [showCompleted, setShowCompleted] = useState(true);
  const [showInProgress, setShowInProgress] = useState(true);
  const [showAvailable, setShowAvailable] = useState(true);
  const [showLocked, setShowLocked] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedNode, setSelectedNode] = useState<PrerequisiteGraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch prerequisite graph data from correct endpoint
  const { data: graphResponse, isLoading, error } = useQuery<{ success: boolean; prerequisiteGraph: PrerequisiteGraph; error?: string }>({
    queryKey: ['/api/courses', courseId, 'prereqs'],
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Extract graph data from API response
  const graphData = graphResponse?.success ? graphResponse.prerequisiteGraph : null;

  // Determine course status based on student progress
  const determineNodeStatus = useCallback((node: PrerequisiteGraphNode): string => {
    if (completedCourses.includes(node.courseCode)) {
      return 'completed';
    }
    
    const currentEnrollment = enrollments.find(e => e.courseCode === node.courseCode);
    if (currentEnrollment) {
      return 'in_progress';
    }
    
    // Check if prerequisites are met (simplified logic)
    const prerequisites = graphData?.edges.filter(edge => 
      edge.toCourseId === node.courseId && edge.relationshipType === 'prerequisite'
    ) || [];
    
    const prerequisitesMet = prerequisites.every(edge => {
      const prereqNode = graphData?.nodes.find(n => n.courseId === edge.fromCourseId);
      return prereqNode && completedCourses.includes(prereqNode.courseCode);
    });
    
    return prerequisitesMet ? 'available' : 'locked';
  }, [completedCourses, enrollments, graphData]);

  // Process graph data with status information
  const processedNodes = graphData?.nodes.map(node => ({
    ...node,
    status: determineNodeStatus(node)
  })) || [];

  // Filter nodes based on current filters
  const filteredNodes = processedNodes.filter(node => {
    if (!showCompleted && node.status === 'completed') return false;
    if (!showInProgress && node.status === 'in_progress') return false;
    if (!showAvailable && node.status === 'available') return false;
    if (!showLocked && node.status === 'locked') return false;
    if (selectedDepartment !== 'all' && node.department !== selectedDepartment) return false;
    return true;
  });

  // Get unique departments for filter
  const departments = Array.from(new Set(processedNodes.map(node => node.department).filter(Boolean)));

  // Group nodes by level for layout
  const nodesByLevel = filteredNodes.reduce((acc, node) => {
    if (!acc[node.level]) acc[node.level] = [];
    acc[node.level].push(node);
    return acc;
  }, {} as Record<number, PrerequisiteGraphNode[]>);

  // Calculate positions for all nodes
  const nodePositions = new Map<string, { x: number; y: number; width: number; height: number }>();
  Object.entries(nodesByLevel).forEach(([level, nodes]) => {
    nodes.forEach((node, index) => {
      const position = calculateNodePosition(node, index, parseInt(level), nodes.length);
      nodePositions.set(node.courseId, position);
    });
  });

  // Filter edges to only show edges between visible nodes
  const filteredEdges = graphData?.edges.filter(edge => 
    filteredNodes.some(n => n.courseId === edge.fromCourseId) &&
    filteredNodes.some(n => n.courseId === edge.toCourseId)
  ) || [];

  // Zoom and pan functions
  const handleZoomIn = () => {
    setTransform(prev => ({ ...prev, scale: Math.min(prev.scale * 1.2, 3) }));
  };

  const handleZoomOut = () => {
    setTransform(prev => ({ ...prev, scale: Math.max(prev.scale / 1.2, 0.3) }));
  };

  const handleReset = () => {
    setTransform({ x: 0, y: 0, scale: 1 });
  };

  // Handle mouse wheel zoom
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.3, Math.min(3, prev.scale * delta))
    }));
  }, []);

  // Handle mouse drag for panning
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    setTransform(prev => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    }));
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Set up event listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      container.removeEventListener('wheel', handleWheel);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleWheel, handleMouseMove, handleMouseUp, isDragging]);

  // Center the graph initially
  useEffect(() => {
    if (graphData && nodePositions.size > 0) {
      const positions = Array.from(nodePositions.values());
      const bounds = {
        minX: Math.min(...positions.map(p => p.x)),
        maxX: Math.max(...positions.map(p => p.x + p.width)),
        minY: Math.min(...positions.map(p => p.y)),
        maxY: Math.max(...positions.map(p => p.y + p.height))
      };
      
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (containerRect) {
        const centerX = containerRect.width / 2 - (bounds.minX + bounds.maxX) / 2;
        const centerY = containerRect.height / 2 - (bounds.minY + bounds.maxY) / 2;
        setTransform(prev => ({ ...prev, x: centerX, y: centerY }));
      }
    }
  }, [graphData, nodePositions.size]);

  if (error) {
    return (
      <Alert className="border-destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load prerequisite graph. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header with controls */}
      <div className="flex items-center justify-between p-4 border-b bg-card">
        <div>
          <h3 className="font-semibold text-lg">Prerequisite Graph</h3>
          <p className="text-sm text-muted-foreground">
            Interactive course dependency visualization
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilterOpen(true)}
            data-testid="button-graph-filters"
          >
            <Filter className="w-4 h-4 mr-1" />
            Filters
          </Button>
          
          <div className="flex items-center border rounded-md">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomOut}
              data-testid="button-zoom-out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomIn}
              data-testid="button-zoom-in"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-reset-view"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="p-3 border-b bg-muted/30">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-orange-600" />
            <span>In Progress</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="w-4 h-4 text-blue-600" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="w-4 h-4 text-gray-600" />
            <span>Prerequisites Missing</span>
          </div>
        </div>
      </div>

      {/* Graph container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-hidden relative bg-background cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        data-testid="graph-container"
      >
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading prerequisite graph...</span>
            </div>
          </div>
        ) : !graphData || filteredNodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <Info className="w-8 h-8 mx-auto mb-2" />
              <p>No prerequisite relationships found for this course.</p>
            </div>
          </div>
        ) : (
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            className="overflow-visible"
          >
            <defs>
              {/* Arrow marker for edges */}
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="hsl(var(--muted-foreground))"
                />
              </marker>
              
              {/* Highlight arrow marker */}
              <marker
                id="arrowhead-highlight"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="hsl(217 100% 24%)"
                />
              </marker>
            </defs>
            
            <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
              {/* Edges */}
              {filteredEdges.map((edge, index) => {
                const fromPos = nodePositions.get(edge.fromCourseId);
                const toPos = nodePositions.get(edge.toCourseId);
                
                if (!fromPos || !toPos) return null;
                
                const isHighlighted = hoveredNode === edge.fromCourseId || hoveredNode === edge.toCourseId;
                
                return (
                  <g key={`edge-${index}`}>
                    <line
                      x1={fromPos.x + fromPos.width / 2}
                      y1={fromPos.y + fromPos.height}
                      x2={toPos.x + toPos.width / 2}
                      y2={toPos.y}
                      stroke={isHighlighted ? "hsl(217 100% 24%)" : "hsl(var(--muted-foreground))"}
                      strokeWidth={isHighlighted ? "2" : "1"}
                      markerEnd={isHighlighted ? "url(#arrowhead-highlight)" : "url(#arrowhead)"}
                      className="transition-all duration-200"
                    />
                    
                    {/* Edge label for relationship type */}
                    {edge.relationshipType !== 'prerequisite' && (
                      <text
                        x={(fromPos.x + fromPos.width / 2 + toPos.x + toPos.width / 2) / 2}
                        y={(fromPos.y + fromPos.height + toPos.y) / 2}
                        textAnchor="middle"
                        fontSize="10"
                        fill="hsl(var(--muted-foreground))"
                        className="pointer-events-none"
                      >
                        {edge.relationshipType}
                      </text>
                    )}
                  </g>
                );
              })}
              
              {/* Nodes */}
              {filteredNodes.map((node) => {
                const position = nodePositions.get(node.courseId);
                if (!position) return null;
                
                const isHovered = hoveredNode === node.courseId;
                
                return (
                  <g 
                    key={node.courseId}
                    transform={`translate(${position.x}, ${position.y})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode(node.courseId)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => {
                      setSelectedNode(node);
                      onCourseClick?.(node);
                    }}
                  >
                    {/* Node background */}
                    <rect
                      width={position.width}
                      height={position.height}
                      rx="8"
                      fill="hsl(var(--card))"
                      stroke={getNodeBorderColor(node.status)}
                      strokeWidth={isHovered ? "3" : "2"}
                      className="transition-all duration-200 hover:drop-shadow-md"
                    />
                    
                    {/* Status indicator */}
                    <circle
                      cx={position.width - 15}
                      cy={15}
                      r="6"
                      fill={getNodeColor(node.status)}
                    />
                    
                    {/* Course code */}
                    <text
                      x={10}
                      y={20}
                      fontSize="12"
                      fontWeight="bold"
                      fill="hsl(var(--foreground))"
                      className="pointer-events-none"
                    >
                      {node.courseCode}
                    </text>
                    
                    {/* Course title (truncated) */}
                    <text
                      x={10}
                      y={35}
                      fontSize="10"
                      fill="hsl(var(--muted-foreground))"
                      className="pointer-events-none"
                    >
                      {node.title.length > 25 ? `${node.title.slice(0, 25)}...` : node.title}
                    </text>
                    
                    {/* Credit hours */}
                    <text
                      x={10}
                      y={50}
                      fontSize="9"
                      fill="hsl(var(--muted-foreground))"
                      className="pointer-events-none"
                    >
                      {node.creditHours} credits
                    </text>
                    
                    {/* Level indicator */}
                    <text
                      x={10}
                      y={65}
                      fontSize="8"
                      fill="hsl(var(--muted-foreground))"
                      className="pointer-events-none"
                    >
                      Level {node.level}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>

      {/* Filter Dialog */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Graph Filters</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Course Status</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="show-completed"
                    checked={showCompleted}
                    onCheckedChange={setShowCompleted}
                  />
                  <Label htmlFor="show-completed" className="text-sm">Completed</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="show-progress"
                    checked={showInProgress}
                    onCheckedChange={setShowInProgress}
                  />
                  <Label htmlFor="show-progress" className="text-sm">In Progress</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="show-available"
                    checked={showAvailable}
                    onCheckedChange={setShowAvailable}
                  />
                  <Label htmlFor="show-available" className="text-sm">Available</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="show-locked"
                    checked={showLocked}
                    onCheckedChange={setShowLocked}
                  />
                  <Label htmlFor="show-locked" className="text-sm">Locked</Label>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <Label className="text-sm font-medium">Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept!}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Course Detail Dialog */}
      {selectedNode && (
        <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getStatusIcon(selectedNode.status)}
                {selectedNode.courseCode} - {selectedNode.title}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Credits:</span> {selectedNode.creditHours}
                </div>
                <div>
                  <span className="font-medium">Department:</span> {selectedNode.department}
                </div>
                <div>
                  <span className="font-medium">Level:</span> {selectedNode.level}
                </div>
                <div>
                  <span className="font-medium">Status:</span>
                  <Badge variant="outline" className="ml-2">
                    {selectedNode.status?.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}