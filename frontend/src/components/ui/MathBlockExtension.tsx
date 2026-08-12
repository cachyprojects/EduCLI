import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import React, { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

const MathLiveComponent = ({ node, updateAttributes, deleteNode }: any) => {
  const mfRef = useRef<any>(null);

  useEffect(() => {
    // @ts-ignore
    if (typeof window !== 'undefined' && !window.mathlive) {
      // @ts-ignore
      window.mathlive = { fontsDirectory: 'https://unpkg.com/mathlive@0.110.0/dist/fonts' };
    }
    import('mathlive').then(() => {
      // MathLive initialized
    });
  }, []);

  useEffect(() => {
    const mf = mfRef.current;
    if (mf) {
      // Set initial value only once to avoid cursor jumping
      if (mf.value !== node.attrs.value) {
        mf.value = node.attrs.value;
      }
      
      const handleInput = (e: any) => {
        updateAttributes({ value: e.target.value });
      };
      
      mf.addEventListener('input', handleInput);
      return () => mf.removeEventListener('input', handleInput);
    }
  }, [node.attrs.value, updateAttributes]);

  return (
    <NodeViewWrapper className="math-block my-2 inline-block w-full relative group">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-2 pr-12 shadow-inner group-hover:border-indigo-400 transition-colors">
        {/* @ts-ignore - custom element */}
        <math-field 
          ref={mfRef}
          fonts-directory="https://unpkg.com/mathlive@0.110.0/dist/fonts"
          style={{
            fontSize: '1.25rem',
            width: '100%',
            background: 'transparent',
            outline: 'none',
            color: '#e2e8f0',
          }}
        >
          {node.attrs.value}
        {/* @ts-ignore */}
        </math-field>
        
        <button
          onClick={() => deleteNode()}
          className="absolute top-1/2 right-3 -translate-y-1/2 p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all"
          title="Usuń wzór"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </NodeViewWrapper>
  );
};

export const MathBlock = Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  
  addAttributes() {
    return {
      value: { 
        default: '',
        parseHTML: element => element.getAttribute('value') || element.textContent || '',
      }
    };
  },
  
  parseHTML() {
    return [{ tag: 'math-field' }];
  },
  
  renderHTML({ HTMLAttributes }) {
    return ['math-field', mergeAttributes(HTMLAttributes)];
  },
  
  addNodeView() {
    return ReactNodeViewRenderer(MathLiveComponent);
  }
});
