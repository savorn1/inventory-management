export interface Permission {
  id: number
  name: string
  action: string
  description: string
  module: string
}

export interface Role {
  id: number
  name: string
  code: string
  isDefault: boolean
  description: string
  permissions: Permission[]
}

export interface CreateRoleDTO {
  name: string
  code: string
  isDefault: boolean
  description: string
  permissionIds: number[]
}
