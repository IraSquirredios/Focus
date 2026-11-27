import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/hooks';
import { fetchTemplateById } from '@/requests';
import { LoadingPage } from '@/components';
import { Template } from '@/types';
import EditHeader from './EditHeader';
import Survey from '../Surveys/Survey';

const previewText =
  'Здесь пишем описание опроса, зачем он нужен, что считает, какой процент сотрудников должен принять участие и т.д. В конце указываем, что “вы можете изменить текст названия, приветствия и результирующей странице. В режиме редактирования вы так же сможете выбрать цвет для страницы. Все изменения будут доступны в предпросмотре и на странице опроса.';

const btnText = 'Использовать этот шаблон';

const Preview = () => {
  const isMenuSmall = useAppSelector((s) => s.ui.isMenuSmall);
  const [templateInfo, setTemplateInfo] = useState<Template>();
  const urlParams = useParams().pollId;

  const getTemplate = async (id: string) => {
    const result = await fetchTemplateById(id);
    if (result) setTemplateInfo(result);
  };

  useEffect(() => {
    if (urlParams) {
      localStorage.setItem('templateId', urlParams);
      getTemplate(urlParams);
    } else {
      const templateId = localStorage.getItem('templateId');
      if (templateId) {
        getTemplate(templateId);
      }
    }
  }, [urlParams]);

  return templateInfo ? (
    <div>
      <EditHeader
        mode="preview"
        sideSmall={isMenuSmall}
        save={btnText}
        heading={templateInfo?.templateName}
        paragraph={previewText}
        currentPage="Preview"
        hasChanged={false}
      />
      <Survey
        preview={true}
        template={false}
      />
    </div>
  ) : (
    <LoadingPage />
  );
};

export default Preview;
