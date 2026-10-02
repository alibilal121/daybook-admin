import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import { toast } from 'react-toastify';
import api from '../../../api/client';

const EDGE_COLORS = {
  requires:   '#0ea5e9',
  recommends: '#f59e0b',
  introduces: '#8b5cf6',
  assesses:   '#10b981',
};

const DEPTH_COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#64748b'];

export default function PrerequisiteGraph() {
  const { t } = useLocale();
  const { id } = useParams();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [root, setRoot] = useState(null);

  useEffect(() => {
    api.get(`/admin/curriculum/skills/${id}/prerequisite-tree`)
      .then(r => {
        const tree = r.data;
        setRoot(tree);

        // Position nodes by depth — deeper prerequisites go left
        const byDepth = {};
        for (const n of tree.nodes) {
          if (!byDepth[n.depth]) byDepth[n.depth] = [];
          byDepth[n.depth].push(n);
        }

        const maxDepth = Math.max(...tree.nodes.map(n => n.depth), 0);
        const flowNodes = [];
        for (const [depth, list] of Object.entries(byDepth)) {
          list.forEach((n, i) => {
            flowNodes.push({
              id: n.id,
              position: {
                x: 100 + (maxDepth - Number(depth)) * 260,
                y: 80 + i * 130,
              },
              data: {
                label: (
                  <div style={{ textAlign: 'left', minWidth: 160 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{n.title}</div>
                    <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>{n.code}</div>
                    <div style={{ fontSize: 10, color: '#94a3b8' }}>Difficulty {n.difficulty} · Depth {n.depth}</div>
                  </div>
                ),
              },
              style: {
                background: '#fff',
                border: `2px solid ${DEPTH_COLORS[n.depth % DEPTH_COLORS.length]}`,
                borderRadius: 10,
                padding: '4px 8px',
                width: 220,
              },
            });
          });
        }
        setNodes(flowNodes);

        const flowEdges = tree.edges.map((e, i) => ({
          id: `e${i}`,
          source: e.from,
          target: e.to,
          label: e.edge_type,
          animated: e.edge_type === 'requires',
          style: { stroke: EDGE_COLORS[e.edge_type] || '#94a3b8', strokeWidth: 2 },
          labelStyle: { fill: EDGE_COLORS[e.edge_type], fontWeight: 700, fontSize: 10 },
          labelBgStyle: { fill: '#fff', fillOpacity: 0.9 },
        }));
        setEdges(flowEdges);
      })
      .catch(e => toast.error(e.response?.data?.error || 'Load failed'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-slate">Loading graph…</div>;

  return (
    <div className="p-8">
      <div className="text-sm text-slate mb-4">
        <Link to="/curriculum/skills" className="hover:text-emerald-600">{t('admin.auto.skills')}</Link>
        <span className="mx-2">/</span>
        <Link to={`/curriculum/skills/${id}`} className="hover:text-emerald-600 font-mono">{root?.nodes[0]?.code || id}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.prerequisite_graph')}</span>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <PageTitle as="h1">{t('admin.auto.prerequisite_graph')}</PageTitle>
          <p className="text-slate mt-1">
            {nodes.length} node{nodes.length === 1 ? '' : 's'} · {edges.length} edge{edges.length === 1 ? '' : 's'} ·
            {' '}<span className="font-mono text-xs text-slate">{root?.nodes[0]?.title}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {Object.entries(EDGE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1 text-xs">
              <span style={{ background: color, width: 12, height: 12, borderRadius: 3, display: 'inline-block' }}></span>
              <span className="text-slate">{type}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden" style={{ height: '70vh' }}>
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background color="#e5e7eb" gap={20} />
          <Controls />
          <MiniMap
            nodeColor={n => n.style?.border?.split(' ')[2] || '#10b981'}
            style={{ background: '#f8fafc' }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
