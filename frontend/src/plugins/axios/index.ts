import type { IApiServiceRequestMethodParams, IApiServiceResponse } from '@/types';
import axios from 'axios';

axios.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error: any) {
    // const { data, config, status } = error.response;
    // callAlert(config.customParams, data?.detail, "warning");

    // if (status === 401) {
    //   storeMain.logout();
    // }

    return Promise.reject(error);
  }
);

async function axiosRequest({ method, path, payload, params }: IApiServiceRequestMethodParams): Promise<IApiServiceResponse> {
  if (method === 'get') {
    return axios[method](path, params);
  } else if (method === 'delete') {
    return axios[method](path, {
      headers: params,
      data: payload
    });
  } else {
    return axios[method](path, payload, params);
  }
}

export { axiosRequest };
