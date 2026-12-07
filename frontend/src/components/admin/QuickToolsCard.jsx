import Button from '../Button';

const quickToolLinks = [
  {
    label: 'Uusi jäsen',
    description: 'Lisää uusi asiakas ja jäsenyys',
    to: '/admin/jasenet?action=new',
  },
  {
    label: 'Lisää kalenteriin',
    description: 'Luo uusi ohjattu tunti toimipaikalle',
    to: '/admin/tunnit?action=new',
  },
  {
    label: 'Varastonhallinta',
    description: 'Tarkista välinesaldot ja tulevat vuokrat',
    to: '/admin/vuokrat',
  },
  {
    label: 'Infonäytöt & bannerit',
    description: 'Julkaise ilmoituksia ja avaa aula-TV',
    to: '/admin/infonaytot',
  },
];

/**
 * Displays quick action shortcuts matching the Admin Dashboard wireframe.
 *
 * @returns QuickToolsCard component.
 */
function QuickToolsCard() {
  return (
    <section
      aria-labelledby="quick-tools-heading"
      className="flex h-full flex-col rounded-xl border border-black/5 bg-white p-6 shadow-sm"
    >
      <h2 id="quick-tools-heading" className="text-xl font-bold text-dark">
        Pikatyökalut
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Yleisimmät ylläpitotoiminnot yhdellä klikkauksella
      </p>

      <div className="mt-5 flex flex-1 flex-col gap-3">
        {quickToolLinks.map((tool, index) => (
          <Button
            key={tool.to}
            to={tool.to}
            variant={index === 0 ? 'dark' : 'light'}
            className={`w-full flex-col items-start! justify-start! border border-black/10 py-3! text-left! ${
              index === 0 ? '' : 'hover:border-dark/30'
            }`}
          >
            <span className="text-sm font-bold">{tool.label}</span>
            <span
              className={`text-xs font-normal ${
                index === 0 ? 'text-white/75' : 'text-gray-600'
              }`}
            >
              {tool.description}
            </span>
          </Button>
        ))}
      </div>
    </section>
  );
}

export default QuickToolsCard;
