import { useCallback, useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import StudioHeader from '../../components/studio/StudioHeader';
import StudioHome from '../../components/studio/StudioHome';
import LessonEditor from '../../components/studio/editors/LessonEditor';
import CourseEditor from '../../components/studio/editors/CourseEditor';
import UnitEditor from '../../components/studio/editors/UnitEditor';
import NewNodeModal from '../../components/studio/modals/NewNodeModal';
import ImportModal from '../../components/studio/modals/ImportModal';
import MediaDrawer from '../../components/studio/drawers/MediaDrawer';

/**
 * Studio — content workbench.
 * No tree: course grid is home; drill-in via clicks in each editor.
 * Breadcrumb reflects the navigation stack (course → unit → lesson).
 */
export default function Studio() {
  const [navStack, setNavStack] = useState([]); // [{ type, id, data }]
  const [editorMeta, setEditorMeta] = useState({ dirty: false, saving: false, lastSaved: null });
  const [treeKey, setTreeKey] = useState(0);
  const [modal, setModal] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [searchParams] = useSearchParams();

  const lessonEditorRef = useRef(null);
  const courseEditorRef = useRef(null);
  const unitEditorRef = useRef(null);

  const selected = navStack[navStack.length - 1] || null;

  const bumpTree = useCallback(() => setTreeKey(k => k + 1), []);

  // Push a new node onto the stack
  const pushNode = useCallback((node) => {
    if (node?.action === 'newCourse') { setModal({ type: 'course', parent: null }); return; }
    if (node?.action === 'newUnit')   { setModal({ type: 'unit',   parent: { id: node.id } }); return; }
    if (node?.action === 'newLesson') { setModal({ type: 'lesson', parent: { id: node.id } }); return; }
    setNavStack(prev => [...prev, node]);
    setEditorMeta({ dirty: false, saving: false, lastSaved: null });
  }, []);

  const popTo = useCallback((index) => {
    setNavStack(prev => prev.slice(0, index + 1));
    setEditorMeta({ dirty: false, saving: false, lastSaved: null });
  }, []);

  const goHome = useCallback(() => {
    setNavStack([]);
    setEditorMeta({ dirty: false, saving: false, lastSaved: null });
  }, []);

  const handleMeta = useCallback((meta) => setEditorMeta(meta), []);
  const handleSave = useCallback(() => lessonEditorRef.current?.save(), []);

  const handleCreated = useCallback((newNode) => {
    setModal(null);
    bumpTree();
    if (newNode?.id) {
      setNavStack([{ type: modal?.type || 'course', id: newNode.id, data: newNode }]);
    }
  }, [modal, bumpTree]);

  // Deep-link: /learning/studio?course=X / ?unit=Y / ?lesson=Z
  useEffect(() => {
    const course = searchParams.get('course');
    const unit = searchParams.get('unit');
    const lesson = searchParams.get('lesson');
    if (searchParams.get('import') === '1') setShowImport(true);
    if (lesson) setNavStack([{ type: 'lesson', id: lesson }]);
    else if (unit) setNavStack([{ type: 'unit', id: unit }]);
    else if (course) setNavStack([{ type: 'course', id: course }]);
  }, [searchParams]);

  // Breadcrumb — clickable for all but the current node
  const breadcrumb = navStack.map((n, i) => ({
    label: n.data?.name || n.data?.title || n.id,
    onClick: i < navStack.length - 1 ? () => popTo(i) : undefined,
  }));

  const showSave = selected?.type === 'lesson';

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] -m-6">
      <StudioHeader
        breadcrumb={breadcrumb}
        dirty={editorMeta.dirty}
        saving={editorMeta.saving}
        lastSaved={editorMeta.lastSaved}
        onSave={showSave ? handleSave : undefined}
      />

      <main className="flex-1 flex flex-col min-h-0 bg-zinc-50/50">
        {!selected ? (
          <StudioHome
            onSelect={pushNode}
            onNewCourse={() => setModal({ type: 'course', parent: null })}
            onImport={() => setShowImport(true)}
            onMedia={() => setShowMedia(true)}
            refreshKey={treeKey}
          />
        ) : selected.type === 'lesson' ? (
          <LessonEditor
            ref={lessonEditorRef}
            lessonId={selected.id}
            onMetaChange={handleMeta}
            onSaved={bumpTree}
          />
        ) : selected.type === 'unit' ? (
          <UnitEditor
            ref={unitEditorRef}
            unitId={selected.id}
            onChanged={bumpTree}
            onSelectLesson={(l) => pushNode({ type: 'lesson', id: l.id, data: l.data })}
          />
        ) : selected.type === 'course' ? (
          <CourseEditor
            ref={courseEditorRef}
            courseId={selected.id}
            onChanged={bumpTree}
            onSelectUnit={(u) => pushNode({ type: 'unit', id: u.id, data: u.data })}
          />
        ) : null}
      </main>

      {modal && (
        <NewNodeModal
          type={modal.type}
          parent={modal.parent}
          onClose={() => setModal(null)}
          onCreated={handleCreated}
        />
      )}

      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onImported={(courseId) => {
            setShowImport(false);
            bumpTree();
            if (courseId) setNavStack([{ type: 'course', id: courseId }]);
          }}
        />
      )}

      {showMedia && (
        <MediaDrawer onClose={() => setShowMedia(false)} />
      )}
    </div>
  );
}
