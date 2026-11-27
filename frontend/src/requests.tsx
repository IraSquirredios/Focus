import { apiService } from './services';
import { CreateProfileInfo, CreateUserInfo, EditPollInfo, FiringPayload, HiringPayload, OrgData, ProfileData, PublicSettingsResponse, UserData } from './types';

export const fetchPublicSettings = (tenant: string) => {
  if (!tenant) return Promise.resolve(null);
  return apiService.request({ name: 'getPublicSettings', pathParams: { tenant } }).then((resp: any) => resp.data as PublicSettingsResponse);
};

export const fetchAccountSettings = (account_id: string, param: string) => {
  if (!account_id) return Promise.resolve(null);
  return apiService
    .request({ name: 'getAccountSettings', pathParams: { account_id, param } })
    .then((resp: any) => resp.data as PublicSettingsResponse);
};

export const fetchSkillHistoryGateway = (emp_Id: string, skill_id: string) => {
  return apiService.request({ name: 'getSkillHistoryGateWay', pathParams: { skill_id: skill_id, emp_Id: emp_Id } }).then((resp: any) => resp.data);
};

export const fetchSkillsByEmpIdGateway = (emp_Id: string, history_dates?: string, skill_ids?: string) => {
  return apiService
    .request({ name: 'getEmpSkillsGateWay', pathParams: { emp_Id, history_dates, skill_ids } })
    .then((resp: any) => resp.data.data)
    .catch(() => 'error');
};

export const fetchAssessmentsDatesByEmpsAndSkills = (employees: string, skills: string) => {
  return apiService
    .request({ name: 'getAsseessmentsDates', pathParams: { employees, skills } })
    .then((resp: any) => resp.data.data)
    .catch((err: any) => err);
};

export const fetchOrgInfo = (orgId: string) => {
  return apiService
    .request({ name: 'getOrgInfoById', pathParams: { orgId } })
    .then((resp: any) => resp.data.data)
    .catch(() => console.log('fetchOrgInfo error'));
};

export const fetchEmpsByName = (last_name: string, token: string) => {
  return apiService.request({ name: 'getEmpsByLastName', pathParams: { last_name, token } }).then((resp: any) => {
    return resp.data.data;
  });
};

export const fetchCorpAccountsById = (user_id: string) => {
  return apiService
    .request({ name: 'getCorpAccountsByUserId', pathParams: { user_id } })
    .then((resp: any) => {
      return resp.data.data
  })
  .catch(() => []);
};

export const fetchEmpInfoById = (employeeId: string, token: string) => {
  return apiService
    .request({ name: 'getEmployeeById', pathParams: { employeeId, token } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const postAssessments = (data: any, token: string) => {
  return apiService
    .request({
      name: 'postSkillInfo',
      payload: data,
      pathParams: { token }
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const fetchOrgsByUserId = (user_id: string, org_id: string, token: string) => {
  return apiService
    .request({ name: 'getOrgsByUserId', pathParams: { user_id, org_id, token } })
    .then((resp: any) => resp.data)
    .catch((err: any) => err.status);
};

export const fetchOrgsByAccountId = (account_id: string, token: string) => {
  return apiService.request({ name: 'getOrgsByAccountId', pathParams: { account_id, token } }).then((resp: any) => resp.data);
};

export const postOrgsByUserId = (user_id: string, account_id: string, org_ids: string[], token: string) => {
  return apiService
    .request({
      name: 'postOrgsByUserId',
      pathParams: { user_id, account_id, token },
      payload: {
        organization_ids: org_ids
      }
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const deleteOrgsByUserId = (user_id: string, account_id: string, org_ids: string[], token: string) => {
  const payload = {
    organization_ids: org_ids
  };

  return apiService
    .request({
      name: 'deleteOrgsByUserId',
      pathParams: { user_id, account_id, token },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const fireEmp = (payload: FiringPayload[], profile_id: string, token: string) => {
  return apiService
    .request({ name: 'fireEmp', pathParams: { profile_id, token }, payload })
    .then((resp: any) => {
      return resp;
    })
    .catch((err: any) => err);
};

export const fetchEmpsByParams = (last_name: string, first_name: string, middle_name: string, contact_email: string, contact_phone: string, token: string) => {
  return apiService.request({ name: 'getEmpsByParams', pathParams: { last_name, first_name, middle_name, contact_email, contact_phone, token } }).then((resp: any) => resp.data.data);
};

export const fetchEmpsById = (id: string, token: string) => {
  return apiService.request({ name: 'getProfilesById', pathParams: { id, token } }).then((resp: any) => resp.data.data);
};

export const fetchSpecialties = (token: string) => {
  return apiService.request({ name: 'getSpecialties', pathParams: { token } }).then((resp: any) => resp.data);
};

export const postEmpNewSpecialty = (data: any, token: string) => {
  return apiService
    .request({
      name: 'postEmpNewSpecialty',
      pathParams: { token },
      payload: data
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const postNewUser = (payload: CreateUserInfo, token: string, account_id: string) => {
  return apiService
    .request({
      name: 'postNewUser',
      pathParams: { token, account_id },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const postNewProfile = (payload: CreateProfileInfo, token: string) => {
  return apiService
    .request({
      name: 'postNewProfile',
      pathParams: { token },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const postNewOrg = (payload: OrgData, token: string) => {
  return apiService
    .request({
      name: 'postNewOrg',
      pathParams: { token },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const patchOrg = (payload: OrgData, org_id: string, token: string) => {
  return apiService
    .request({
      name: 'patchOrg',
      pathParams: { token, org_id },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const linkOrgToProject = (payload: any) => {
  return apiService
    .request({
      name: 'linkOrgToProject',
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const linkOrgToAccount = (payload: any) => {
  return apiService
    .request({
      name: 'linkOrgToAccount',
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const patchProfile = (payload: ProfileData, token: string, profile_id: string) => {
  return apiService
    .request({
      name: 'patchProfile',
      pathParams: { token, profile_id },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const getUser = (user_id: string) => {
  return apiService
    .request({
      name: 'getUserById',
      pathParams: { user_id }
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const patchUser = (payload: UserData, token: string, user_id: string) => {
  return apiService
    .request({
      name: 'patchUser',
      pathParams: { token, user_id },
      payload
    })
    .then((resp: any) => resp)
    .catch((err: any) => err);
};

export const fetchSkillsByEmpId = (empId: string, token: string) => {
  return apiService.request({ name: 'getSkills', pathParams: { evaluatedIdList: [empId], token } }).then((resp: any) => resp.data.data);
};

export const fetchSkillHistory = (emp_Id: string, skill_id: string, token: string) => {
  return apiService.request({ name: 'getSkillHistory', pathParams: { skill_id, emp_Id, token } }).then((resp: any) => resp.data);
};

export const deactivateAssessment = (assessment_id: string, evaluated_id: string, token: string) => {
  return apiService.request({ name: 'deactivateAssessment', pathParams: { assessment_id, evaluated_id, token } });
};

export const activateAssessment = (assessment_id: string, evaluated_id: string, token: string) => {
  return apiService.request({ name: 'activateAssessment', pathParams: { assessment_id, evaluated_id, token } }).then((resp: any) => resp.data);
};

export const fetchPollsByCompId = (company_id: string) => {
  return apiService
    .request({ name: 'getPollsByCompId', pathParams: { company_id } })
    .then((resp: any) => {
      return resp.data;
    })
    .catch(() => []);
};

export const fetchPollsByUserId = (user_id: string) => {
  return apiService
    .request({ name: 'getPollsByUserId', pathParams: { user_id } })
    .then((resp: any) => {
      return resp.data;
    })
    .catch(() => []);
};

export const fetchReports = (user_id: string) => {
  return apiService
    .request({ name: 'getReportsByUserId', pathParams: { user_id } })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const fetchReportsByTemplate = (template_id: string, report_type: string) => {
  return apiService
    .request({ name: 'getReportsByTemplate', pathParams: { template_id, report_type } })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const fetchReportsByReportId = (report_id: string) => {
  return apiService
    .request({ name: 'getReportsByReportId', pathParams: { report_id } })
    .then((resp: any) => resp.data.data[0])
    .catch(() => []);
};

export const fetchReportByReportAnswerIds = (report_id: string, answer_id: string) => {
  return apiService
    .request({ name: 'getReportByReportAnswerIds', pathParams: { report_id, answer_id } })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const fetchTemplateById = (template_id: string) => {
  return apiService
    .request({ name: 'getTemplateById', pathParams: { template_id } })
    .then((resp: any) => resp.data)
    .catch(() => []);
};

export const fetchPollById = (poll_id: string) => {
  return apiService
    .request({ name: 'getPollById', pathParams: { poll_id } })
    .then((resp: any) => resp.data)
    .catch(() => []);
};
export const createPoll = (editInfo: EditPollInfo) => {
  return apiService
    .request({ name: 'createPoll', payload: editInfo })
    .then((resp: any) => resp.data)
    .catch(() => []);
};

export const editPoll = (editInfo: EditPollInfo, poll_id: string) => {
  return apiService
    .request({ name: 'editPoll', pathParams: { poll_id }, payload: editInfo })
    .then((resp: any) => resp)
    .catch(() => []);
};

export const fetchTemplatesList = (account_id: string) => {
  return apiService
    .request({ name: 'getTemplatesList', pathParams: { account_id } })
    .then((resp: any) => resp)
    .catch(() => []);
};

export const fetchOrganizationsById = (orgId: string) => {
  return apiService
    .request({ name: 'getOrganizationsById', pathParams: { orgId } })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const hireEmp = (payload: HiringPayload, organization_id: string, token: string) => {
  return apiService
    .request({ name: 'hireEmp', pathParams: { organization_id, token }, payload })
    .then((resp: any) => {
      return resp;
    })
    .catch((err: any) => err);
};

export const getTeams = (organization_id: string) => {
  return apiService
    .request({ name: 'getTeams', pathParams: { organization_id } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const getTeamById = (team_id: string) => {
  return apiService
    .request({ name: 'getTeamById', pathParams: { team_id } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const getTeamMembers = (team_id: string) => {
  return apiService
    .request({ name: 'getTeamMembers', pathParams: { team_id } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const getTeamReport = (report_id: string, poll_id: string) => {
  return apiService
    .request({ name: 'getTeamReport', pathParams: { report_id, poll_id } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const getCompetitions = () => {
  return apiService
    .request({ name: 'getCompetitions' })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const getCompetitionById = (quest_id: string) => {
  return apiService
    .request({ name: 'getCompetitionById', pathParams: { quest_id } })
    .then((resp: any) => resp.data.data[0])
    .catch(() => []);
};

export const getApplicationsById = (competition_id: string, process_id: string, page: number, per_page: number) => {
  return apiService
    .request({ name: 'getApplicationsByQuestId', pathParams: { competition_id, process_id, page, per_page } })
    .then((resp: any) => resp.data.data)
    .catch((error: any) => error);
};

export const postApplication = (payload: any) => {
  return apiService
    .request({ name: 'postApplication', payload })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const patchApplication = (task_id: string, payload: any) => {
  return apiService
    .request({ name: 'patchApplication', pathParams: { task_id }, payload })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

export const patchApplicationTaskStatus = (task_id: string, payload: Record<string, string>) => {
  return apiService
    .request({ name: 'patchApplicationTaskStatus', pathParams: { task_id }, payload })
    .then((resp: any) => resp.data.data)
    .catch((error: any) => error);
};

export const postFile = (payload: FormData) => {
  return apiService
    .request({ name: 'postFile', payload })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};
