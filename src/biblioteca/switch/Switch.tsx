import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { useControlavel } from '../util/controlavel'
import './Switch.css'

// Padrão APG "Switch": https://www.w3.org/WAI/ARIA/apg/patterns/switch/
// Switch é liga/desliga com efeito imediato (modo escuro, notificações). Se a escolha só vale
// depois de um "Salvar", o certo é checkbox: é o que a pessoa espera de um formulário.
//
// <button role="switch"> em vez de <input type="checkbox" role="switch">: Enter e Espaço funcionam
// de graça, e não precisa esconder um input nativo e redesenhar outro por cima.

export interface PropsSwitch extends Omit<ComponentPropsWithRef<'button'>, 'onChange' | 'value' | 'children'> {
  marcado?: boolean
  marcadoPadrao?: boolean
  aoMudar?: (marcado: boolean) => void
  /** Nome visível. Não muda com o estado: quem diz se está ligado é o aria-checked. */
  children: ReactNode
  /** Texto menor abaixo do nome, ligado por aria-describedby. */
  descricao?: ReactNode
}

export function Switch({
  marcado,
  marcadoPadrao = false,
  aoMudar,
  children,
  descricao,
  className,
  onClick,
  disabled,
  ...props
}: PropsSwitch) {
  const [ligado, definir] = useControlavel(marcado, marcadoPadrao, aoMudar)
  const id = useId()
  return (
    <div className={['tr-switch', className].filter(Boolean).join(' ')} data-desabilitado={disabled || undefined}>
      <span className="tr-switch-textos">
        {/* <label> num botão vale: clicar no texto também liga e desliga, e vira o nome acessível. */}
        <label htmlFor={`${id}botao`} className="tr-switch-rotulo">
          {children}
        </label>
        {descricao && (
          <span id={`${id}descricao`} className="tr-switch-descricao">
            {descricao}
          </span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        id={`${id}botao`}
        aria-checked={ligado}
        aria-describedby={descricao ? `${id}descricao` : undefined}
        disabled={disabled}
        className="tr-switch-trilho"
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented) definir(!ligado)
        }}
        {...props}
      >
        {/* Ícone dentro do pino: o estado não depende só de cor (WCAG 1.4.1). */}
        <span className="tr-switch-pino" aria-hidden="true">
          <svg viewBox="0 0 24 24">{ligado ? <path d="M6 12.5l4 4 8-9" /> : <path d="M7 7l10 10M17 7L7 17" />}</svg>
        </span>
      </button>
    </div>
  )
}
