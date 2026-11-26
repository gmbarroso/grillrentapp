"use client"

import { Badge as UiBadge } from "../ui/badge"
import { Button as UiButton } from "../ui/button"

import type React from "react"
import { useState, useCallback } from "react"
import { useTranslation } from "react-i18next"
import { useAuth } from "../../context/AuthContext"
import { useDeleteNotice } from "../../hooks/notice/useDeleteNotice"
import { Modal, Button, PaginationControls } from "../"
import { useToast } from "../../context/ToastContext"
import { Trash2, Edit, Bell, MessageCircle } from "lucide-react"
import EditNoticeForm from "../NoticeForm/EditNoticeForm"
import { styles as uiStyles } from "./NoticeBoard.styles"
import type { Notice } from "../../types"

interface NoticeBoardProps {
  notices: Notice[]
  unreadNoticeIds?: Set<string>
  shouldFadeUnreadBadges?: boolean
  canManageNotices?: boolean
  currentPage: number
  lastPage: number
  currentLimit: number
  onNoticeDeleted: (noticeId: string) => void
  onNoticeUpdated: () => void
  onChangePage: (page: number) => void
  onChangeLimit: (limit: number) => void
}

const NoticeBoard: React.FC<NoticeBoardProps> = ({
  notices,
  unreadNoticeIds,
  shouldFadeUnreadBadges = false,
  canManageNotices = false,
  currentPage,
  lastPage,
  currentLimit,
  onNoticeDeleted,
  onNoticeUpdated,
  onChangePage,
  onChangeLimit,
}) => {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { deleteNotice } = useDeleteNotice()
  const [isDeleting, setIsDeleting] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null)
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null)
  const { showToast } = useToast()

  const handleDeleteClick = (noticeId: string) => {
    setSelectedNoticeId(noticeId)
    setIsModalOpen(true)
  }

  const handleEditClick = (notice: Notice) => {
    setEditingNotice(notice)
  }

  const handleCancelEdit = () => {
    setEditingNotice(null)
  }

  const handleConfirmDelete = useCallback(async () => {
    if (isDeleting) return
    if (selectedNoticeId) {
      try {
        setIsDeleting(true)
        const { success, error } = await deleteNotice(selectedNoticeId)

        if (success) {
          await onNoticeDeleted(selectedNoticeId)
        } else {
          console.error("Error deleting notice:", error)
          showToast(t("NoticeBoard.DeleteError"), "error")
        }
      } catch (error) {
        console.error("Error deleting notice:", error)
        showToast(t("NoticeBoard.DeleteError"), "error")
      } finally {
        setIsDeleting(false)
        setIsModalOpen(false)
        setSelectedNoticeId(null)
      }
    } else {
      setIsModalOpen(false)
      setSelectedNoticeId(null)
    }
  }, [selectedNoticeId, deleteNotice, onNoticeDeleted, showToast, t, isDeleting])

  const handleCloseModal = useCallback(() => {
    if (isDeleting) return
    setIsModalOpen(false)
    setSelectedNoticeId(null)
  }, [isDeleting])

  const canShowManageActions = user?.role === "admin" && canManageNotices

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const whatsappStatusLabel = (status?: string) => {
    if (!status) return null
    if (status === "sent") return "WhatsApp enviado"
    if (status === "retrying" || status === "pending") return "WhatsApp pendente"
    if (status === "failed") return "WhatsApp falhou"
    if (status === "skipped") return "WhatsApp desativado"
    return null
  }

  return (
    <div className={uiStyles("notice-board")}>
      {notices.length === 0 ? (
        <div className={uiStyles("no-notices-message")}>{t("NoticeBoard.NoNotices")}</div>
      ) : (
        <>
          <div className={uiStyles("notices-container")}>
            {notices.map((notice) => (
              <div key={notice.id} className={uiStyles("notice-item")}>
                <div className={uiStyles("notice-header")}>
                  <div className={uiStyles("notice-heading")}>
                    <div className={uiStyles("notice-icon-box")}>
                      <Bell size={15} />
                    </div>
                    <div className={uiStyles("notice-title-wrap")}>
                      <div className={uiStyles("notice-title-line")}>
                        <h4 className={uiStyles("notice-title")}>{notice.title}</h4>
                        {unreadNoticeIds?.has(notice.id) ? (
                          <UiBadge variant="outline" className={uiStyles(`notice-new-chip ${shouldFadeUnreadBadges ? "fade-out" : ""}`.trim())}>
                            Novo
                          </UiBadge>
                        ) : null}
                      </div>
                      <div className={uiStyles("notice-subtitle")}>{notice.subtitle || "Comunicado oficial"}</div>
                    </div>
                  </div>

                  <div className={uiStyles("notice-header-right")}>
                    {notice.sendViaWhatsapp || /whats/i.test(`${notice.subtitle} ${notice.content}`) ? (
                      <UiBadge variant="outline" className={uiStyles("notice-channel-chip")}>
                        <MessageCircle size={13} />
                        WhatsApp
                      </UiBadge>
                    ) : null}
                    {notice.sendViaWhatsapp && whatsappStatusLabel(notice.whatsappDeliveryStatus) ? (
                      <span className={uiStyles(`notice-whatsapp-status notice-whatsapp-status-${notice.whatsappDeliveryStatus || "pending"}`)}>
                        {whatsappStatusLabel(notice.whatsappDeliveryStatus)}
                      </span>
                    ) : null}
                    {canShowManageActions && (
                      <div className={uiStyles("notice-actions")}>
                        <UiButton variant="ghost"
                          onClick={() => handleEditClick(notice)}
                          className={uiStyles("edit-button")}
                          aria-label={t("NoticeBoard.Edit")}
                        >
                          <Edit size={16} />
                        </UiButton>
                        <UiButton variant="ghost"
                          onClick={() => handleDeleteClick(notice.id)}
                          className={uiStyles("delete-button")}
                          aria-label={t("NoticeBoard.Delete")}
                        >
                          <Trash2 size={16} />
                        </UiButton>
                      </div>
                    )}
                  </div>
                </div>
                <div className={uiStyles("notice-content")}>{notice.content}</div>
                <div className={uiStyles("notice-footer")}>
                  <span className={uiStyles("notice-author")}>Por {notice.authorName}</span>
                  <span className={uiStyles("notice-date")}>{formatDate(notice.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
          <PaginationControls
            className={uiStyles("notice-board-pagination pagination-separated")}
            currentPage={currentPage}
            lastPage={lastPage}
            currentLimit={currentLimit}
            onChangePage={onChangePage}
            onChangeLimit={onChangeLimit}
            pageSizeOptions={[10, 20, 50]}
          />
        </>
      )}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2>{t("NoticeBoard.ConfirmDeleteTitle")}</h2>
        <p>{t("NoticeBoard.ConfirmDeleteMessage")}</p>
        <div className={uiStyles("modal-actions")}>
          <Button variant="danger" onClick={handleConfirmDelete} isLoading={isDeleting} loadingText="Excluindo aviso..." className={uiStyles("confirm-delete-button")}>
            {t("NoticeBoard.ConfirmDelete")}
          </Button>
          <Button variant="secondary" onClick={handleCloseModal} disabled={isDeleting} className={uiStyles("cancel-button")}>
            {t("NoticeBoard.CancelDelete")}
          </Button>
        </div>
      </Modal>

      <Modal isOpen={Boolean(editingNotice)} onClose={handleCancelEdit} wide>
        {editingNotice ? (
          <EditNoticeForm
            notice={editingNotice}
            onNoticeUpdated={() => {
              setEditingNotice(null)
              onNoticeUpdated()
            }}
            onCancel={handleCancelEdit}
          />
        ) : null}
      </Modal>
    </div>
  )
}

export default NoticeBoard
