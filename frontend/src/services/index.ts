// DI CONTAINER
import { methods } from '@/data/methods.data';
import { axiosRequest } from '@/plugins/axios';
import { ApiService } from '@/services/apiService';

const apiService = new ApiService(() => '', axiosRequest, methods);

export { apiService };
