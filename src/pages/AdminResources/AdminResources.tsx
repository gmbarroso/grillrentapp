import { useState } from "react";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { Card } from "../../components/ui/card";
import { AdminCardsPageSkeleton, Button, Modal } from "../../components";
import { useAllResources } from "../../hooks/resource/useAllResources";
import { useDeleteResource } from "../../hooks/resource/useDeleteResource";
import { useReservationPaymentCatalog } from "../../hooks/booking/useReservationPaymentCatalog";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  extractApiErrorMessage,
  fetchWithAuthHandling,
  getApiBaseUrl,
} from "../../utils/api";
import { money } from "../../utils/reservationPayments";
import type { Resource } from "../../types";
import ResourceEditor, { type ResourceEditorPayload } from "./ResourceEditor";
import { styles } from "./AdminResources.styles";

export default function AdminResources() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const {
    data: resources,
    isLoading,
    fetchResources,
  } = useAllResources(token ?? "");
  const catalog = useReservationPaymentCatalog();
  const { deleteResource, isLoading: deleting } = useDeleteResource();
  const [resourceToDelete, setResourceToDelete] = useState<Resource | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [saving, setSaving] = useState(false);
  const openEditor = (resource: Resource | null = null) => {
    setEditing(resource);
    setEditorOpen(true);
  };
  const closeEditor = () => {
    if (!saving) setEditorOpen(false);
  };
  const closeDelete = () => {
    if (!deleting) {
      setResourceToDelete(null);
      setDeleteError("");
    }
  };
  const save = async (body: ResourceEditorPayload) => {
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetchWithAuthHandling(
        `${getApiBaseUrl()}/resources${editing ? "/" + encodeURIComponent(editing.id) : ""}`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      if (!response.ok)
        throw new Error(
          await extractApiErrorMessage(
            response,
            "Não foi possível salvar o recurso.",
          ),
        );
      setEditorOpen(false);
      showToast(
        editing
          ? "Recurso atualizado com sucesso."
          : "Recurso criado com sucesso.",
        "success",
      );
      const results = await Promise.allSettled([
        fetchResources(),
        catalog.mutate(),
      ]);
      if (results.some((result) => result.status === "rejected"))
        showToast(
          "O recurso foi salvo. Atualize a página para conferir a lista e as regras.",
          "error",
        );
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!resourceToDelete || deleting) return;
    setDeleteError("");
    try {
      await deleteResource(resourceToDelete.id);
      setResourceToDelete(null);
      showToast("Recurso excluído com sucesso.", "success");
      const results = await Promise.allSettled([
        fetchResources(),
        catalog.mutate(),
      ]);
      if (results.some((result) => result.status === "rejected"))
        showToast(
          "O recurso foi excluído. Atualize a página para conferir a lista.",
          "error",
        );
    } catch (e) {
      setDeleteError(
        e instanceof Error ? e.message : "Não foi possível excluir o recurso.",
      );
    }
  };
  if (isLoading && !resources) return <AdminCardsPageSkeleton />;
  return (
    <div className={styles("admin-resources-page")}>
      <header className={styles("admin-page-heading with-action")}>
        <div>
          <h2>Recursos</h2>
          <p>
            Cadastre os espaços e defina preço, duração e regras de cada
            recurso.
          </p>
        </div>
        <Button onClick={() => openEditor()}>
          <Plus size={14} />
          Novo Recurso
        </Button>
      </header>
      {catalog.error && (
        <p role="status" className="tw:text-sm tw:text-muted-foreground">
          Não foi possível consultar as configurações de cobrança.{" "}
          <button
            type="button"
            className="tw:text-primary tw:underline"
            onClick={() => void catalog.mutate()}
          >
            Tentar novamente
          </button>
        </p>
      )}
      <section className={styles("resources-grid")}>
        {(resources ?? []).map((resource: Resource) => {
          const policy = catalog.data?.policies.find(
            (policy) => policy.resourceId === resource.id,
          );
          const paid = policy && policy.pricing.mode !== "free";
          return (
            <Card
              as="article"
              key={resource.id}
              className={styles("resource-card")}
            >
              <header>
                <div className={styles("resource-title-block")}>
                  <span className={styles("resource-icon-box")}>
                    <CalendarDays size={14} />
                  </span>
                  <h3>{resource.name}</h3>
                </div>
                <small>
                  {resource.type === "hourly" ? "Por horário" : "Dia inteiro"}
                </small>
              </header>
              <p className={styles("resource-description")}>
                {resource.description?.trim() ||
                  (resource.type === "hourly"
                    ? "Reserva por período de horário"
                    : "Reserva por dia completo")}
              </p>
              {catalog.data?.enabled && (
                <p className="tw:mb-3 tw:text-sm tw:font-medium">
                  {paid
                    ? `${money(policy.pricing.amountCents || 0)} por ${resource.type === "daily" ? "diária" : `período de ${policy.pricing.blockMinutes} minutos`}`
                    : "Gratuito"}
                </p>
              )}
              <div className="tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <Button
                  variant="link"
                  size="sm"
                  aria-label={`Editar recurso ${resource.name}`}
                  onClick={() => openEditor(resource)}
                  disabled={saving || deleting || catalog.isLoading}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Editar
                </Button>
                <Button
                  variant="link"
                  size="sm"
                  className="tw:text-destructive tw:hover:text-destructive"
                  aria-label={`Excluir recurso ${resource.name}`}
                  onClick={() => {
                    setDeleteError("");
                    setResourceToDelete(resource);
                  }}
                  disabled={deleting}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Excluir
                </Button>
              </div>
            </Card>
          );
        })}
      </section>
      <Modal isOpen={editorOpen} onClose={closeEditor} wide>
        {editorOpen && (
          <ResourceEditor
            key={editing?.id || "new"}
            resource={editing}
            policy={catalog.data?.policies.find(
              (policy) => policy.resourceId === editing?.id,
            )}
            paymentsAvailable={catalog.data?.enabled === true && !catalog.error}
            connected={catalog.data?.configured === true}
            busy={saving}
            onSave={save}
            onCancel={closeEditor}
          />
        )}
      </Modal>
      <Modal isOpen={!!resourceToDelete} onClose={closeDelete}>
        <div className="tw:space-y-4">
          <h3 className="tw:text-xl tw:font-semibold">Excluir recurso</h3>
          <p>
            Deseja excluir o recurso <strong>{resourceToDelete?.name}</strong>?
          </p>
          <p className="tw:text-sm tw:text-muted-foreground">
            Esta ação não pode ser desfeita. Recursos com histórico de reservas
            ou pagamentos não podem ser excluídos.
          </p>
          {deleteError && (
            <p
              role="alert"
              className="tw:rounded-lg tw:bg-destructive/10 tw:p-3 tw:text-sm tw:text-destructive"
            >
              {deleteError}
            </p>
          )}
          <div className={styles("resource-modal-actions")}>
            <Button
              variant="secondary"
              disabled={deleting}
              onClick={closeDelete}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              disabled={deleting}
              isLoading={deleting}
              loadingText="Excluindo…"
              onClick={() => void remove()}
            >
              Excluir recurso
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
