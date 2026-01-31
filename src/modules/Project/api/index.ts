import request from '@/utils/request'

export function getProjectList (params) {
  return request({
    url: '/projects',
    method: 'get',
    params
  })
}

export function getProjectDetail (projectId: string) {
  return request({
    url: `/projects/${ projectId }`,
    method: 'get'
  })
}

export function createProject (data) {
  return request({
    url: '/projects',
    method: 'post',
    data
  })
}

export function updateProject (projectId: string, data) {
  return request({
    url: `/projects/${ projectId }`,
    method: 'put',
    data
  })
}

export function deleteProject (projectId: string) {
  return request({
    url: `/projects/${ projectId }`,
    method: 'delete'
  })
}

export function getProjectDataSources (projectId: string, params) {
  return request({
    url: `/projects/${ projectId }/data-sources`,
    method: 'get',
    params
  })
}

export function createProjectDataSource (projectId: string, data) {
  return request({
    url: `/projects/${ projectId }/data-sources`,
    method: 'post',
    data
  })
}

export function getDataSourceDetail (dataSourceId: string) {
  return request({
    url: `/data-sources/${ dataSourceId }`,
    method: 'get'
  })
}

export function updateDataSource (dataSourceId: string, data) {
  return request({
    url: `/data-sources/${ dataSourceId }`,
    method: 'put',
    data
  })
}

export function deleteDataSource (dataSourceId: string) {
  return request({
    url: `/data-sources/${ dataSourceId }`,
    method: 'delete'
  })
}

export function toggleDataSource (dataSourceId: string, data) {
  return request({
    url: `/data-sources/${ dataSourceId }/enable`,
    method: 'patch',
    data
  })
}

export function testDataSourceConnection (data) {
  return request({
    url: '/data-sources/test-connection',
    method: 'post',
    data
  })
}

export function getPluginTokens (dataSourceId: string, params) {
  return request({
    url: `/data-sources/${ dataSourceId }/tokens`,
    method: 'get',
    params
  })
}

export function createPluginToken (dataSourceId: string, data) {
  return request({
    url: `/data-sources/${ dataSourceId }/tokens`,
    method: 'post',
    data
  })
}

export function revokePluginToken (dataSourceId: string, tokenId: string) {
  return request({
    url: `/data-sources/${ dataSourceId }/tokens/${ tokenId }`,
    method: 'delete'
  })
}

export function requestUploadSignature (data) {
  return request({
    url: '/uploads/sign',
    method: 'post',
    data
  })
}
