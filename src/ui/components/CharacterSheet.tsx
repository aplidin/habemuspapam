import { attributeLabels, habemusTexts, languageLabels, regionLabels } from '@data/index';
import { describeLevel, describeRisk } from '@engine/narrative/descriptors';
import { ATTRIBUTE_KEYS } from '@engine/rules/character';
import type { PlayerProfile } from '@engine/types';
import { CoatOfArms } from '@ui/art/CoatOfArms';
import { TONE_CLASS } from './Dossier';

interface CharacterSheetProps {
  player: PlayerProfile;
  /** Nombre de la trayectoria, ya resuelto desde los datos. */
  trayectoria: string;
  /** Texto a mostrar si aún no hay nombre. */
  sinNombre: string;
}

/** Ficha del cardenal del jugador, tal como la leería un vaticanista. */
export function CharacterSheet({ player, trayectoria, sinNombre }: CharacterSheetProps) {
  const salud = describeLevel(player.saludFisica);
  const paz = describeLevel(player.pazInterior);
  const ambicion = describeRisk(player.ambicionPercibida);

  return (
    <div className="text-sm">
      {player.escudo && (
        <div className="float-right -mr-1 -mt-1 ml-3 w-24 text-center">
          <CoatOfArms spec={player.escudo} papal={player.escudo.timbre} titulo={habemusTexts.escudo} className="w-full" />
          {player.lema && (
            <p lang="la" className="font-titulo text-[0.7rem] font-bold leading-tight text-purpura">
              {player.lema}
            </p>
          )}
        </div>
      )}
      <p className="font-titulo text-lg font-semibold leading-snug">
        {player.nombreSecular || sinNombre}
      </p>
      <p className="text-tinta/80">
        {trayectoria} · <span className="font-cifra">{player.edadInicial}</span> años
        <br />
        {regionLabels[player.origenRegional].nombre}
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
        {ATTRIBUTE_KEYS.map((key) => (
          <div key={key} className="flex items-baseline justify-between gap-2">
            <dt>{attributeLabels[key].nombre}</dt>
            <dd className="font-cifra font-semibold">{player.atributos[key]}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3">
        <span className="font-titulo font-semibold">Lenguas: </span>
        {player.idiomas.map((l) => languageLabels[l]).join(', ')}.
      </p>

      <ul className="mt-3 space-y-1 leading-relaxed">
        <li>
          Salud: <span className={TONE_CLASS[salud.tono]}>{salud.etiqueta}</span>.
        </li>
        <li>
          Paz interior: <span className={TONE_CLASS[paz.tono]}>{paz.etiqueta}</span>.
        </li>
        <li>
          Ambición que te atribuyen:{' '}
          <span className={TONE_CLASS[ambicion.tono]}>{ambicion.etiqueta}</span>.
        </li>
      </ul>
    </div>
  );
}
