import employeePhoto from '../../../assets/images/user-photo.jpg';

export function EmployeeInfo() {
  return (
    <section
      className="
        w-64
        translate-x-[1px] translate-y-[6px]
        shrink-0

        max-xl:w-44
      "
    >
      <div className="flex flex-col items-start gap-[18px]">
        <div
          className="
            h-[340px]
            w-64
            overflow-hidden
            rounded-xl

            max-xl:h-[234px]
            max-xl:w-44
          "
        >
          <img
            className="h-full w-full object-cover"
            src={employeePhoto}
            alt="Иванова Маргарита Ивановна"
          />
        </div>

        <div className="w-full">
          <h2
            className="
              mb-2.5
              text-2xl
              font-semibold
              leading-8
              text-bulma

              max-xl:text-xl
              max-xl:leading-7
            "
          >
            Иванова Маргарита Ивановна
          </h2>

          <p className="m-0 text-sm leading-5 text-trunks">
            Product-менеджер
          </p>
        </div>
      </div>
    </section>
  );
}
