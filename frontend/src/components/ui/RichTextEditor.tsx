"use client";

import React, { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { MathBlock } from "./MathBlockExtension";
import { Bold, Italic, List, ListOrdered, Quote, Image as ImageIcon, Heading2, Subscript as SubscriptIcon, Superscript as SuperscriptIcon, Calculator, ChevronDown, Sigma } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const MATH_SYMBOLS = [
  "∑", "√", "∫", "∞", "π", "Δ", "θ", "α", "β", "γ", "μ", "λ", "σ", "Ω", "≈", "≠", "≤", "≥", "∩", "∪", "⊂", "∈", "±", "×", "÷", "°"
];

export default function RichTextEditor({ content, onChange }: { content: string, onChange: (html: string) => void }) {
  const [showMathSymbols, setShowMathSymbols] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit, Image, Subscript, Superscript, MathBlock],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-invert max-w-none focus:outline-none min-h-[200px] text-slate-200 text-sm",
      },
    },
  });

  if (!editor) return null;

  const addImage = () => {
    const url = window.prompt("Podaj link URL do obrazka (np. z Imgur):");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const insertSymbol = (symbol: string) => {
    editor.chain().focus().insertContent(symbol).run();
    setShowMathSymbols(false);
  };

  return (
    <div className="border border-white/10 rounded-xl bg-slate-950/50 overflow-hidden flex flex-col">
      <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-900/80 border-b border-white/10 relative">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("bold") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Pogrubienie"
        >
          <Bold size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("italic") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Kursywa"
        >
          <Italic size={16} />
        </button>
        
        <div className="w-px h-4 bg-white/10 mx-1" />
        
        <button
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("subscript") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Indeks dolny (Subscript)"
        >
          <SubscriptIcon size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("superscript") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Indeks górny (Superscript)"
        >
          <SuperscriptIcon size={16} />
        </button>
        
        <button
          onClick={() => editor.chain().focus().insertContent({ type: 'mathBlock', attrs: { value: '\\frac{x}{y}' } }).run()}
          className="p-1.5 rounded-md hover:bg-white/10 transition text-slate-400 flex items-center gap-1"
          title="Dodaj zaawansowany wzór (ułamki, potęgi)"
        >
          <Sigma size={16} />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMathSymbols(!showMathSymbols)}
            className={`p-1.5 rounded-md hover:bg-white/10 transition flex items-center gap-1 ${showMathSymbols ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
            title="Wstaw symbol matematyczny"
          >
            <Calculator size={16} />
            <ChevronDown size={12} />
          </button>
          
          <AnimatePresence>
            {showMathSymbols && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 mt-2 w-64 p-3 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-50 grid grid-cols-6 gap-2"
              >
                {MATH_SYMBOLS.map(symbol => (
                  <button
                    key={symbol}
                    onClick={() => insertSymbol(symbol)}
                    className="p-2 rounded-lg bg-slate-950 border border-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 hover:border-cyan-500/30 transition text-sm font-black flex items-center justify-center"
                    title={`Wstaw ${symbol}`}
                  >
                    {symbol}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-px h-4 bg-white/10 mx-1" />
        
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("heading", { level: 2 }) ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Nagłówek"
        >
          <Heading2 size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("bulletList") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Lista punktowana"
        >
          <List size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("orderedList") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Lista numerowana"
        >
          <ListOrdered size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-1.5 rounded-md hover:bg-white/10 transition ${editor.isActive("blockquote") ? "bg-white/15 text-cyan-400" : "text-slate-400"}`}
          title="Cytat"
        >
          <Quote size={16} />
        </button>
        <div className="w-px h-4 bg-white/10 mx-1" />
        <button
          onClick={addImage}
          className="p-1.5 rounded-md hover:bg-white/10 transition text-slate-400"
          title="Dodaj obraz z linku"
        >
          <ImageIcon size={16} />
        </button>
      </div>
      
      {/* Click outside to close symbols popup if open */}
      <div 
        className="p-4 flex-1 cursor-text relative"
        onClick={() => setShowMathSymbols(false)}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
