export type TicketStatus = 'open' | 'in_progress' | 'resolved'
export type TicketPriority = 'low' | 'medium' | 'high'

export interface TicketAssignee {
  id: number
  name: string
  email: string
}

export interface Ticket {
  id: number
  user_id: number
  email_subject: string
  customer_email: string
  original_email: string
  category: string
  summary: string
  priority: TicketPriority
  order_reference: string | null
  product_name: string | null
  suggested_action: string | null
  missing_information: string[] | null
  suggested_reply: string | null
  status: TicketStatus
  user: TicketAssignee | null
  created_at: string
  updated_at: string
}

export interface TicketFilters {
  q?: string
  status?: TicketStatus | ''
  priority?: TicketPriority | ''
  category?: string
  user_id?: string
  date_from?: string
  date_to?: string
  page?: number
  per_page?: number
}

export interface TicketPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface TicketPage {
  data: Ticket[]
  meta: TicketPagination
}

export type TicketUpdatePayload = Partial<
  Pick<
    Ticket,
    | 'email_subject'
    | 'customer_email'
    | 'original_email'
    | 'category'
    | 'summary'
    | 'priority'
    | 'order_reference'
    | 'product_name'
    | 'suggested_action'
    | 'missing_information'
    | 'suggested_reply'
    | 'status'
  >
>
