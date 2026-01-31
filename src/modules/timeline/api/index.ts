import request from '@/utils/request'

export function getTimelineEvents (projectId: string, params) {
  return request({
    url: `/projects/${ projectId }/timeline/events`,
    method: 'get',
    params
  })
}

export function getTimelineAxes (projectId: string) {
  return request({
    url: `/projects/${ projectId }/timeline/axes`,
    method: 'get'
  })
}

export function updateTimelineAxes (projectId: string, data) {
  return request({
    url: `/projects/${ projectId }/timeline/axes`,
    method: 'put',
    data
  })
}

export function searchTimeline (projectId: string, data) {
  return request({
    url: `/projects/${ projectId }/timeline/search`,
    method: 'post',
    data
  })
}

export function getProjectNotifications (projectId: string, params) {
  return request({
    url: `/projects/${ projectId }/notifications`,
    method: 'get',
    params
  })
}
