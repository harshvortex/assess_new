import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  addCustomWidget,
  closeDrawer,
  setActiveCategory,
  setCategoryWidgets,
} from "../features/dashboard/dashboardSlice";

type DraftSelection = Record<string, string[]>;

interface DraftNewWidget {
  id: string;
  categoryId: string;
  name: string;
  text: string;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

export function AddWidgetDrawer() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.dashboard.categories);
  const widgetsById = useAppSelector((state) => state.dashboard.widgets);
  const { isOpen, activeCategoryId } = useAppSelector(
    (state) => state.dashboard.drawer
  );

  const [draftWidgetIds, setDraftWidgetIds] = useState<DraftSelection>({});
  const [draftNewWidgets, setDraftNewWidgets] = useState<DraftNewWidget[]>([]);
  const [newWidgetName, setNewWidgetName] = useState("");
  const [newWidgetText, setNewWidgetText] = useState("");
  const [formError, setFormError] = useState("");

  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;

      const initialDraft: DraftSelection = {};
      for (const category of categories) {
        initialDraft[category.id] = [...category.widgetIds];
      }
      setDraftWidgetIds(initialDraft);
      setDraftNewWidgets([]);
      setNewWidgetName("");
      setNewWidgetText("");
      setFormError("");

      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else if (!isOpen && wasOpenRef.current) {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    }

    wasOpenRef.current = isOpen;
  }, [isOpen, categories]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dispatch(closeDrawer());
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && (active === first || !drawerRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !drawerRef.current.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  const activeCategory =
    categories.find((cat) => cat.id === activeCategoryId) ?? categories[0];

  const handleToggle = (
    categoryId: string,
    widgetId: string,
    isChecked: boolean
  ) => {
    setDraftWidgetIds((prev) => {
      const current = prev[categoryId] ?? [];
      const next = isChecked
        ? current.includes(widgetId)
          ? current
          : [...current, widgetId]
        : current.filter((id) => id !== widgetId);

      return { ...prev, [categoryId]: next };
    });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();

    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + categories.length) % categories.length;
    const nextCategory = categories[nextIndex];
    dispatch(setActiveCategory(nextCategory.id));
    setFormError("");
    document.getElementById(`drawer-tab-${nextCategory.id}`)?.focus();
  };

  const handleAddDraftWidget = (event: FormEvent) => {
    event.preventDefault();
    if (!activeCategory) return;

    const trimmedName = newWidgetName.trim();
    const trimmedText = newWidgetText.trim();

    if (!trimmedName || !trimmedText) {
      setFormError("Both widget name and widget text are required.");
      return;
    }

    const id = crypto.randomUUID();
    setDraftNewWidgets((prev) => [
      ...prev,
      { id, categoryId: activeCategory.id, name: trimmedName, text: trimmedText },
    ]);
    setDraftWidgetIds((prev) => {
      const current = prev[activeCategory.id] ?? activeCategory.widgetIds;
      return {
        ...prev,
        [activeCategory.id]: [...current, id],
      };
    });

    setNewWidgetName("");
    setNewWidgetText("");
    setFormError("");
  };

  const handleCancel = () => {
    dispatch(closeDrawer());
  };

  const handleConfirm = () => {
    for (const draft of draftNewWidgets) {
      dispatch(addCustomWidget(draft));
    }
    dispatch(setCategoryWidgets(draftWidgetIds));
  };

  const existingWidgets = activeCategory
    ? activeCategory.availableWidgetIds
        .map((id) => widgetsById[id])
        .filter(Boolean)
        .map((widget) => ({ id: widget.id, name: widget.name, isDraft: false }))
    : [];

  const pendingWidgets = activeCategory
    ? draftNewWidgets
        .filter((draft) => draft.categoryId === activeCategory.id)
        .map((draft) => ({ id: draft.id, name: draft.name, isDraft: true }))
    : [];

  const availableWidgets = [...existingWidgets, ...pendingWidgets];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40"
        onClick={handleCancel}
        aria-hidden="true"
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-widget-drawer-title"
        className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between bg-[#14147d] px-5 py-3 text-white">
          <h2 id="add-widget-drawer-title" className="text-sm font-semibold">
            Add Widget
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleCancel}
            aria-label="Close drawer"
            className="cursor-pointer rounded px-1 text-xl leading-none text-white/90 hover:text-white focus:outline-2 focus:outline-white"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="mb-3 text-xs text-slate-600">
            Personalise your dashboard by adding the following widget
          </p>

          <div
            role="tablist"
            aria-label="Widget categories"
            className="mb-4 flex gap-6 border-b border-slate-200"
          >
            {categories.map((category, index) => {
              const isActive = category.id === activeCategory?.id;
              return (
                <button
                  key={category.id}
                  id={`drawer-tab-${category.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`drawer-panel-${category.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    dispatch(setActiveCategory(category.id));
                    setFormError("");
                  }}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`cursor-pointer border-b-2 pb-2 text-xs transition focus:outline-2 focus:outline-offset-2 focus:outline-[#14147d] ${
                    isActive
                      ? "border-[#14147d] font-semibold text-[#14147d]"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {category.tabLabel}
                </button>
              );
            })}
          </div>

          {activeCategory && (
            <div
              id={`drawer-panel-${activeCategory.id}`}
              role="tabpanel"
              aria-labelledby={`drawer-tab-${activeCategory.id}`}
            >
              <div className="space-y-2.5">
                {availableWidgets.length > 0 ? (
                  availableWidgets.map((widget) => {
                    const selectedIds =
                      draftWidgetIds[activeCategory.id] ??
                      activeCategory.widgetIds;
                    const isChecked = selectedIds.includes(widget.id);

                    return (
                      <label
                        key={widget.id}
                        className="flex cursor-pointer items-center justify-between gap-2.5 rounded-sm border border-slate-200 px-3 py-2 text-xs text-slate-800 hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                              handleToggle(
                                activeCategory.id,
                                widget.id,
                                e.target.checked
                              )
                            }
                            className="h-3.5 w-3.5 accent-[#14147d]"
                          />
                          <span>{widget.name}</span>
                        </span>

                        {widget.isDraft && (
                          <span className="rounded bg-[#14147d]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#14147d]">
                            Draft
                          </span>
                        )}
                      </label>
                    );
                  })
                ) : (
                  <p className="rounded-sm border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
                    No widgets here yet.
                  </p>
                )}
              </div>

              <form
                onSubmit={handleAddDraftWidget}
                noValidate
                className="mt-6 space-y-3 rounded-md border border-slate-200 bg-slate-50 p-4"
              >
                <h3 className="text-xs font-semibold text-slate-800">
                  Add new widget to {activeCategory.tabLabel}
                </h3>

                <div>
                  <label
                    htmlFor="widget-name-input"
                    className="mb-1 block text-[11px] font-medium text-slate-600"
                  >
                    Widget name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="widget-name-input"
                    type="text"
                    required
                    value={newWidgetName}
                    onChange={(e) => setNewWidgetName(e.target.value)}
                    placeholder="Widget name"
                    className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#14147d] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="widget-text-input"
                    className="mb-1 block text-[11px] font-medium text-slate-600"
                  >
                    Widget text <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="widget-text-input"
                    rows={2}
                    required
                    value={newWidgetText}
                    onChange={(e) => setNewWidgetText(e.target.value)}
                    placeholder="Widget text"
                    className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#14147d] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-[11px] font-medium text-red-600">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="cursor-pointer rounded-sm border border-[#14147d] bg-white px-3 py-1.5 text-xs font-medium text-[#14147d] transition hover:bg-[#14147d]/5 focus:outline-2 focus:outline-offset-2 focus:outline-[#14147d]"
                >
                  + Add to {activeCategory.tabLabel}
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-slate-200 px-5 py-3">
          <button
            type="button"
            onClick={handleCancel}
            className="cursor-pointer rounded-md border border-[#14147d] bg-white px-6 py-1.5 text-xs font-medium text-[#14147d] hover:bg-slate-50 focus:outline-2 focus:outline-offset-2 focus:outline-[#14147d]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="cursor-pointer rounded-md bg-[#14147d] px-6 py-1.5 text-xs font-medium text-white hover:bg-[#0f0f61] focus:outline-2 focus:outline-offset-2 focus:outline-[#14147d]"
          >
            Confirm
          </button>
        </div>
      </aside>
    </div>
  );
}
