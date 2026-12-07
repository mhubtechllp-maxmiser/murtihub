import React, { useState } from 'react';
import { Shield, Cpu, Database, Layout, CheckCircle2 } from 'lucide-react';
import { architectureData } from '../../data/architectureData';
import './TopologyVisualizer.scss';

const nodeIcons = {
  ingress: Shield,
  mesh: Cpu,
  storage: Database,
  client: Layout,
};

// Interactive schematic: a rail runs through the tiers, the segment up to the
// selected tier lights up, and the inspector below shows that tier's detail.
export default function TopologyVisualizer() {
  const nodes = architectureData.topologyNodes;
  const [activeIdx, setActiveIdx] = useState(0);
  const activeNode = nodes[activeIdx] || nodes[0];
  const progress = nodes.length > 1 ? activeIdx / (nodes.length - 1) : 0;

  return (
    <div className="topology-visualizer-card" data-reveal>
      <div className="topology-card-header">
        <div className="topology-status-line">
          <span className="topology-beacon" aria-hidden="true"></span>
          <span className="topology-status-text">Systems Topology · Zero-Trust Active</span>
        </div>
        <div className="topology-metrics-meta">
          <span>Latency &lt;1ms</span>
          <span aria-hidden="true">•</span>
          <span>mTLS v1.3</span>
        </div>
      </div>

      <div className="topology-stage" style={{ '--progress': progress, '--count': nodes.length }}>
        <div className="topology-rail" aria-hidden="true">
          <span className="rail-fill" />
          <span className="rail-packet" />
        </div>

        <div className="topology-nodes-grid" role="tablist" aria-label="System tiers">
          {nodes.map((node, index) => {
            const Icon = nodeIcons[node.id] || Cpu;
            const isSelected = index === activeIdx;
            const isPassed = index < activeIdx;

            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`topology-node-btn ${isSelected ? 'is-selected' : ''} ${isPassed ? 'is-passed' : ''}`}
                onClick={() => setActiveIdx(index)}
              >
                <span className="node-icon-wrapper">
                  <Icon size={20} />
                </span>
                <span className="node-info">
                  <span className="node-seq">{String(index + 1).padStart(2, '0')}</span>
                  <span className="node-title">{node.title}</span>
                  <span className="node-proto">{node.protocols.split('//')[0].trim()}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="topology-inspector-panel" key={activeNode.id} role="tabpanel">
        <div className="inspector-left">
          <span className="inspector-tag">Active Component Telemetry</span>
          <h3 className="inspector-title">{activeNode.title}</h3>
          <p className="inspector-desc">{activeNode.description}</p>
        </div>

        <div className="inspector-right">
          <div className="inspector-spec-box">
            <span className="spec-label">Enforced Protocols</span>
            <div className="spec-chips">
              {activeNode.protocols.split('//').map((p) => (
                <span key={p} className="spec-chip">{p.trim()}</span>
              ))}
            </div>
          </div>
          <div className="inspector-verification">
            <CheckCircle2 size={16} />
            <span>Deterministic state verification enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
