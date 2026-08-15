import { useState, useCallback, KeyboardEvent, memo, useEffect, useRef } from 'react'
import ReactFlow, {
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  addEdge,
  Handle,
  Position,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
  useUpdateNodeInternals,
} from 'reactflow'
import '@reactflow/node-resizer/dist/style.css'
import { NodeResizer } from '@reactflow/node-resizer'
import { motion } from 'framer-motion'
import { HiOutlineSparkles, HiOutlineDocumentText, HiOutlinePhoto, HiOutlineCheckCircle } from 'react-icons/hi2'
import dagre from 'dagre'

// --- 1. Universal Note Block ---
const UniversalNoteNode = memo(({ data, id, selected }: any) => {
  const { setNodes } = useReactFlow()
  const updateNodeInternals = useUpdateNodeInternals()
  const blocks = data.blocks || []

  // Ensure node boundaries update when height changes (e.g., adding blocks)
  useEffect(() => {
    updateNodeInternals(id)
  }, [blocks.length, id, updateNodeInternals])

  const updateBlock = (index: number, newBlockData: any) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id === id) {
        const newBlocks = [...n.data.blocks]
        newBlocks[index] = { ...newBlocks[index], ...newBlockData }
        return { ...n, data: { ...n.data, blocks: newBlocks } }
      }
      return n
    }))
  }

  const onDropInsideNode = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation() // Prevent canvas drop from firing

    const type = event.dataTransfer.getData('application/reactflow')
    if (!type) return

    let newBlock = {}
    if (type === 'text') newBlock = { type: 'text', content: '' }
    if (type === 'task') newBlock = { type: 'task', content: '', done: false }
    if (type === 'image') newBlock = { type: 'image', url: 'https://placehold.co/400x200?text=Dropped+Image' }

    setNodes((nds) => nds.map((n) => {
      if (n.id === id) {
        return { ...n, data: { ...n.data, blocks: [...(n.data.blocks || []), newBlock] } }
      }
      return n
    }))
  }

  const onDragOverInsideNode = (event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  return (
    <div 
      className="custom-node group"
      onDrop={onDropInsideNode}
      onDragOver={onDragOverInsideNode}
      style={{
        border: selected ? '2px solid var(--accent-color)' : '1px solid var(--surface-border)',
        boxShadow: selected ? '0 0 0 1px var(--accent-color), 0 10px 30px rgba(56, 189, 248, 0.2)' : '0 10px 25px rgba(0, 0, 0, 0.5)',
        minWidth: 250,
        minHeight: 100,
        display: 'flex',
        flexDirection: 'column',
        padding: '12px',
        gap: '8px',
        background: 'var(--surface)',
        borderRadius: '8px'
      }}
    >
      <NodeResizer minWidth={250} minHeight={100} isVisible={selected} />
      <Handle type="target" position={Position.Top} className="opacity-0 group-hover:opacity-100 transition-opacity" />
      
      {/* Universal Drag Handle */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ cursor: 'grab', width: '100%', height: '12px', display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
         <div style={{ width: '40px', height: '4px', borderRadius: '2px', background: 'var(--surface-border)' }} />
      </div>

      <div className="nodrag" style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {blocks.length === 0 && (
          <div style={{ color: 'var(--text-secondary)', textAlign: 'center', fontStyle: 'italic', padding: '16px 0' }}>
            Drop blocks here
          </div>
        )}
        {blocks.map((block: any, i: number) => {
          if (block.type === 'text') {
            return (
              <textarea 
                key={i}
                value={block.content}
                onChange={(e) => updateBlock(i, { content: e.target.value })}
                placeholder="Write something..."
                style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', resize: 'none', minHeight: '40px', overflow: 'hidden' }}
                onInput={(e: any) => {
                  e.target.style.height = 'auto'
                  e.target.style.height = e.target.scrollHeight + 'px'
                  updateNodeInternals(id)
                }}
              />
            )
          }
          if (block.type === 'task') {
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked={block.done} onChange={(e) => updateBlock(i, { done: e.target.checked })} style={{ accentColor: 'var(--accent-color)', cursor: 'pointer' }} />
                <input 
                  value={block.content}
                  onChange={(e) => updateBlock(i, { content: e.target.value })}
                  placeholder="To-do item..."
                  style={{ flex: 1, background: 'transparent', border: 'none', color: block.done ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: block.done ? 'line-through' : 'none', outline: 'none' }}
                />
              </div>
            )
          }
          if (block.type === 'image') {
            return <img key={i} src={block.url} alt="block" style={{ width: '100%', borderRadius: '4px', pointerEvents: 'none' }} />
          }
          return null
        })}
      </div>

      <Handle type="source" position={Position.Bottom} className="opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  )
})

const nodeTypes = { universalNode: UniversalNoteNode }

// --- Dagre Layout ---
const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph()
  dagreGraph.setDefaultEdgeLabel(() => ({}))
  
  dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 50 })

  nodes.forEach((node) => {
    // Layout all universal nodes
    if (node.type === 'universalNode') {
      dagreGraph.setNode(node.id, { width: 300, height: 250 })
    }
  })

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target)
  })

  dagre.layout(dagreGraph)

  const layoutedNodes = nodes.map((node) => {
    if (node.type !== 'universalNode') return node
    const nodeWithPosition = dagreGraph.node(node.id)
    if (!nodeWithPosition) return node
    return {
      ...node,
      targetPosition: {
        x: nodeWithPosition.x - 150, // half width
        y: nodeWithPosition.y - 125, // half height
      },
    }
  })

  return { layoutedNodes, edges }
}

function Flow() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const { fitView, screenToFlowPosition } = useReactFlow()
  const [nodes, setNodes] = useState<Node[]>([
    {
      id: '1',
      type: 'universalNode',
      position: { x: 250, y: 100 },
      style: { width: 320, height: 'auto' },
      data: { blocks: [
        { type: 'text', content: 'Project Launch Plan' },
        { type: 'task', content: 'Define MVP scope', done: true },
        { type: 'task', content: 'Design UI mockup', done: false }
      ] },
    },
    {
      id: '2',
      type: 'universalNode',
      position: { x: 650, y: 80 },
      style: { width: 250, height: 'auto' },
      data: { blocks: [
        { type: 'text', content: '"The best designs are invisible."\n- Brainstorming Quote' },
        { type: 'image', url: 'https://placehold.co/400x200?text=Inspiration' }
      ] },
    }
  ])
  const [edges, setEdges] = useState<Edge[]>([])

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  )
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  )
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  )

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  const onDragOverCanvas = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDropCanvas = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData('application/reactflow')

      if (typeof type === 'undefined' || !type) {
        return
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      let initialBlock = {}
      if (type === 'text') initialBlock = { type: 'text', content: '' }
      if (type === 'task') initialBlock = { type: 'task', content: '', done: false }
      if (type === 'image') initialBlock = { type: 'image', url: 'https://placehold.co/400x200?text=Dropped+Image' }

      const newNode: Node = {
        id: `node-${Date.now()}`,
        type: 'universalNode',
        position,
        style: { width: 300, height: 'auto' },
        data: { blocks: [initialBlock] },
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [screenToFlowPosition]
  )

  const scramble = () => {
    const { layoutedNodes } = getLayoutedElements(nodes, edges)
    
    const duration = 500
    const start = performance.now()
    
    const animate = (time: number) => {
      const elapsed = time - start
      const progress = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      
      setNodes((nds) => 
        nds.map((node) => {
          const targetNode = layoutedNodes.find((n) => n.id === node.id)
          if (!targetNode || !targetNode.targetPosition) return node
          
          const targetPos = targetNode.targetPosition as { x: number, y: number }
          return {
            ...node,
            position: {
              x: node.position.x + (targetPos.x - node.position.x) * ease,
              y: node.position.y + (targetPos.y - node.position.y) * ease,
            }
          }
        })
      )
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        fitView({ padding: 0.2, maxZoom: 1, duration: 800 })
      }
    }
    
    requestAnimationFrame(animate)
  }

  return (
    <>
      <div className="top-bar">Mindify - Universal Canvas</div>
      <div className="sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 'bold', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Drag Blocks
        </div>
        <div 
          className="btn-icon" 
          onDragStart={(e) => onDragStart(e, 'text')}
          draggable
          title="Drag Text Block"
          style={{ cursor: 'grab' }}
        >
          <HiOutlineDocumentText size={24} />
        </div>
        <div 
          className="btn-icon" 
          onDragStart={(e) => onDragStart(e, 'task')}
          draggable
          title="Drag Task Block"
          style={{ cursor: 'grab' }}
        >
          <HiOutlineCheckCircle size={24} />
        </div>
        <div 
          className="btn-icon" 
          onDragStart={(e) => onDragStart(e, 'image')}
          draggable
          title="Drag Image Block"
          style={{ cursor: 'grab' }}
        >
          <HiOutlinePhoto size={24} />
        </div>
        <div style={{ height: '1px', background: 'var(--surface-border)', margin: '8px 0' }} />
        <motion.button 
          className="btn-icon" 
          onClick={scramble}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="AI Layout Scramble"
        >
          <HiOutlineSparkles size={24} />
        </motion.button>
      </div>

      <div className="react-flow-wrapper" ref={reactFlowWrapper} style={{ flex: 1, width: '100%', height: '100vh' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onDrop={onDropCanvas}
          onDragOver={onDragOverCanvas}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
          className="react-flow-custom"
        >
          <Background color="var(--surface-border)" gap={24} variant={BackgroundVariant.Dots} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </>
  )
}

function App() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  )
}

export default App
