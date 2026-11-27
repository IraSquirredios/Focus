import domtoimage from 'dom-to-image';
// import html2canvas from 'html2canvas';

export const getWidgetCapture = async (selector: string): Promise<string> => {
  const _widget: Node | null = document.querySelector(selector);
  if (!_widget) return '';

  const dataUrl = await domtoimage.toPng(_widget);
  return dataUrl;
  // const _widgetCanvas: HTMLCanvasElement | null = document.querySelector(`${selector} canvas`);

  // if (!_widget || !_widgetCanvas) return ''; // Проверяем, существуют ли элементы

  // // Клонируем элемент и canvas
  // const widget = _widget.cloneNode(true) as HTMLElement;
  // const widgetCanvas = widget.querySelector('canvas') as HTMLCanvasElement;
  // const widgetCanvasParent = widgetCanvas.parentElement as HTMLElement;

  // if (!widgetCanvas || !widgetCanvasParent) return ''; // Проверяем, что canvas и его родитель существуют

  // // Преобразуем canvas в изображение (URL)
  // const imageURL = _widgetCanvas.toDataURL('image/png');

  // // Создаем элемент img для замены canvas
  // const imgElement: HTMLImageElement = document.createElement('img');
  // imgElement.alt = 'Canvas Image';
  // imgElement.src = imageURL;
  // imgElement.width = _widgetCanvas.width;
  // imgElement.height = _widgetCanvas.height;

  // // Ожидаем загрузки изображения перед продолжением
  // await new Promise<void>((resolve, reject) => {
  //   imgElement.onload = () => resolve();
  //   imgElement.onerror = (error) => reject(error);
  // });

  // // Если img уже существует, удаляем его
  // const existingImg = widgetCanvasParent.querySelector('img');
  // if (existingImg) {
  //   existingImg.remove();
  // }

  // // Добавляем новое изображение и скрываем canvas
  // widgetCanvasParent.insertBefore(imgElement, widgetCanvas);
  // widgetCanvas.remove();

  // try {
  //   // Пропускаем модифицированный виджет через html2canvas
  //   const canvas = await html2canvas(widget, {
  //     allowTaint: true, // Позволяет рендерить элементы без CORS
  //     useCORS: true, // Включение CORS для изображений
  //     backgroundColor: null, // Устанавливаем фон прозрачным
  //     ignoreElements: (element) => {
  //       return element.tagName === 'SCRIPT' || element.tagName === 'STYLE' || element.tagName === 'IFRAME'; // Игнорируем <script>, <style> и <iframe>
  //     }
  //   });
  //   // Возвращаем изображение в формате base64
  //   return canvas.toDataURL('image/png');
  // } catch (error) {
  //   console.error('Ошибка при рендеринге html2canvas:', error);
  //   return '';
  // }
};
