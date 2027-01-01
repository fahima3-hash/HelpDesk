export const views = ['All', 'Unassigned', 'Assigned to me', 'Open', 'In Progress', 'Resolved', 'Closed']

export const viewQuery = (v: string, myId: number): Record<string, string> =>
  v === 'All' ? {} : v === 'Unassigned' ? { unassigned: 'true' }
    : v === 'Assigned to me' ? { assignedTo: String(myId) } : { status: v }