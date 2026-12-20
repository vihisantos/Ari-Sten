/**
 * Demo-only presentation of the sociodemographic catalog.
 *
 * The transcribed clinical source in src/assessment/sociodemographic.ts is
 * never edited. Here the same 27 question ids are given readable labels,
 * proper inputs, conditional follow-ups and suggestion chips, so the demo no
 * longer shows markdown underscores, checkbox symbols or repeated hints.
 */
import { sociodemographicQuestions } from '../assessment/sociodemographic';
import type { DemoField, DemoIconName, DemoKeyboard, DemoRevealField, DemoTextField } from './assessment-flow';

export const religionSuggestions = [
  'Católica',
  'Evangélica',
  'Espírita',
  'Umbanda',
  'Candomblé',
  'Judaísmo',
  'Islamismo',
  'Budismo',
  'Sem religião',
  'Outra',
] as const;

function line(
  id: string,
  label: string,
  placeholder: string,
  helper: string,
  icon: DemoIconName,
  keyboard: DemoKeyboard = 'default',
): DemoTextField {
  return { kind: 'text', id, label, placeholder, helper, keyboard, icon, variant: 'line' };
}

function choice(
  kind: 'radio' | 'check',
  id: string,
  label: string,
  options: readonly string[],
  icons: readonly DemoIconName[] = [],
  reveals: readonly DemoRevealField[] = [],
): DemoField {
  return { kind, id, label, options, icons, helper: 'Selecione uma opção.', reveals };
}

function otherField(id: string, label: string, placeholder: string): DemoRevealField {
  return {
    option: 'Outro',
    field: line(id, label, placeholder, 'Campo aberto para a opção escolhida.', 'chevron-forward-outline'),
  };
}

function numberField(id: string, label: string, placeholder: string, helper: string): DemoRevealField {
  return {
    option: 'Sim',
    field: line(id, label, placeholder, helper, 'cash-outline', 'numeric'),
  };
}

function durationField(id: string, label: string): DemoRevealField {
  return {
    option: 'Sim',
    field: line(id, label, 'Exemplo: 5 anos', 'Informe o tempo aproximado.', 'calendar-outline'),
  };
}

/**
 * Birth date comes before age so the age can be derived. Every id from the
 * original catalog is still present exactly once; no clinical wording is
 * rewritten in the source catalog.
 */
export const sociodemographicPresentation: readonly DemoField[] = [
  line(
    'socio-q01',
    'Nome:',
    'Nome completo conforme documento',
    'Informe o nome completo como está no documento.',
    'person-outline',
  ),
  line(
    'socio-q04',
    'Data de nascimento:',
    'dd/mm/aaaa',
    'Exemplo: 15/08/1958. As barras aparecem sozinhas e a idade é calculada automaticamente.',
    'calendar-outline',
    'numeric',
  ),
  {
    kind: 'text',
    id: 'socio-q03',
    label: 'Idade:',
    placeholder: 'Calculada automaticamente',
    helper: 'Preenchida a partir da data de nascimento.',
    keyboard: 'numeric',
    icon: 'card-outline',
    variant: 'line',
    computed: 'age',
    editable: false,
  },
  choice('radio', 'socio-q02', 'Sexo:', ['Masculino', 'Feminino', 'Outro'], [
    'male-outline', 'female-outline', 'person-outline',
  ], [
    {
      option: 'Outro',
      field: line(
        'socio-q02-outro',
        'Como o paciente se identifica?',
        'Descreva como se identifica',
        'Campo aberto para a opção escolhida.',
        'person-outline',
      ),
    },
  ]),
  choice('radio', 'socio-q05', 'Estado civil:', [
    'Solteiro(a)', 'Casado(a)', 'Viúvo(a)', 'Separado(a)/Divorciado(a)', 'Outro',
  ], [
    'person-outline', 'heart-outline', 'person-outline', 'people-outline', 'chevron-forward-outline',
  ], [otherField('socio-q05-outro', 'Qual estado civil?', 'Descreva o estado civil')]),
  {
    ...line(
      'socio-q06',
      'Religião:',
      'Digite a religião',
      'Escreva ou toque em uma das sugestões abaixo.',
      'heart-outline',
    ),
    suggestions: religionSuggestions,
  },
  choice('radio', 'socio-q07', 'Escolaridade:', [
    'Analfabeto(a)',
    'Sabe ler e escrever',
    'Ensino fundamental incompleto',
    'Ensino fundamental completo',
    'Ensino médio',
    'Ensino superior',
  ], ['school-outline']),
  choice('radio', 'socio-q08', 'Tem filhos?', ['Sim', 'Não'], [
    'checkmark-circle-outline', 'close-outline',
  ], [numberField('socio-q08-quantidade', 'Quantos filhos?', 'Quantidade', 'Informe um número.')]),
  choice('radio', 'socio-q09', 'Recebe visitas da família?', [
    'Sim, com frequência', 'Às vezes', 'Raramente', 'Nunca',
  ], ['people-outline', 'people-outline', 'person-outline', 'close-outline']),
  choice('radio', 'socio-q10', 'Antes de vir para a instituição, morava:', [
    'Sozinho(a)', 'Com a família', 'Com amigos', 'Em outra instituição', 'Outro',
  ], [
    'person-outline', 'home-outline', 'people-outline', 'business-outline', 'chevron-forward-outline',
  ], [otherField('socio-q10-outro', 'Onde morava?', 'Descreva o local')]),
  line(
    'socio-q11',
    'Tempo de institucionalização:',
    'Exemplo: 2 anos e 6 meses',
    'Tempo total informado pelo entrevistado.',
    'calendar-outline',
  ),
  choice('radio', 'socio-q12', 'Motivo principal da institucionalização:', [
    'Falta de cuidador familiar', 'Problemas de saúde', 'Questões financeiras', 'Vontade própria', 'Outro',
  ], [
    'people-outline', 'medkit-outline', 'cash-outline', 'person-outline', 'chevron-forward-outline',
  ], [otherField('socio-q12-outro', 'Qual motivo?', 'Descreva o motivo')]),
  choice('radio', 'socio-q13', 'Fonte principal de renda:', [
    'Aposentadoria', 'Pensão', 'Benefício social (BPC/LOAS)', 'Familiar', 'Outros',
  ], [
    'cash-outline', 'cash-outline', 'cash-outline', 'people-outline', 'chevron-forward-outline',
  ], [{
    option: 'Outros',
    field: line(
      'socio-q13-outro',
      'Qual outra fonte de renda?',
      'Descreva a fonte',
      'Campo aberto para a opção escolhida.',
      'cash-outline',
    ),
  }]),
  line(
    'socio-q14',
    'Renda mensal aproximada:',
    'R$ 0,00',
    'Valor aproximado informado pelo entrevistado.',
    'cash-outline',
  ),
  choice('radio', 'socio-q15', 'Contribui financeiramente com a instituição?', ['Sim', 'Não', 'Parcialmente'], [
    'checkmark-circle-outline', 'close-outline', 'cash-outline',
  ]),
  choice('radio', 'socio-q16', 'Possui plano de saúde?', ['Sim', 'Não'], [
    'checkmark-circle-outline', 'close-outline',
  ]),
  choice('radio', 'socio-q17', 'Como avalia sua saúde atualmente?', [
    'Muito boa', 'Boa', 'Regular', 'Ruim', 'Muito ruim',
  ], ['happy-outline', 'happy-outline', 'person-outline', 'medkit-outline', 'medkit-outline']),
  choice('check', 'socio-q18', 'Diagnósticos médicos conhecidos:', [
    'Hipertensão',
    'Diabetes',
    'Doença cardíaca',
    'Doença pulmonar',
    'Alzheimer ou outro tipo de demência',
    'Depressão',
    'Outro(s)',
    'Nenhum',
  ], [
    'heart-outline',
    'water-outline',
    'pulse-outline',
    'leaf-outline',
    'ribbon-outline',
    'sad-outline',
    'help-circle-outline',
    'close-circle-outline',
  ], [{
    option: 'Outro(s)',
    field: line(
      'socio-q18-outro',
      'Quais outros diagnósticos?',
      'Descreva os diagnósticos',
      'Campo aberto para as opções escolhidas.',
      'medkit-outline',
    ),
  }]),
  choice('radio', 'socio-q19', 'Usa medicamentos diariamente?', ['Sim', 'Não'], [
    'checkmark-circle-outline', 'close-outline',
  ], [numberField('socio-q19-quantidade', 'Quantos medicamentos?', 'Quantidade', 'Informe um número.')]),
  choice('radio', 'socio-q20', 'Precisa de ajuda nas atividades do dia a dia?', ['Sim', 'Não', 'Às vezes'], [
    'checkmark-circle-outline', 'close-outline', 'help-circle-outline',
  ]),
  choice('radio', 'socio-q21', 'Fuma atualmente?', ['Sim', 'Não'], [
    'flame-outline', 'close-outline',
  ], [
    {
      option: 'Não',
      field: choice('radio', 'socio-q22', 'Já fumou no passado?', ['Sim', 'Não'], [
        'flame-outline', 'close-outline',
      ], [durationField('socio-q22-tempo', 'Por quanto tempo fumou?')]),
    },
  ]),
  choice('radio', 'socio-q23', 'Faz uso de bebida alcoólica?', ['Sim', 'Não'], [
    'wine-outline', 'close-outline',
  ], [durationField('socio-q23-tempo', 'Há quanto tempo faz uso?')]),
  choice('radio', 'socio-q24', 'Participa das atividades da instituição?', [
    'Sempre', 'Às vezes', 'Raramente', 'Nunca',
  ], ['checkmark-circle-outline', 'help-circle-outline', 'person-outline', 'close-outline'], [
    {
      option: 'Sempre',
      field: line('socio-q24-qual', 'Qual atividade?', 'Oficinas, exercícios, lazer...', 'Atividade principal.', 'star-outline'),
    },
    {
      option: 'Às vezes',
      field: line('socio-q24-qual', 'Qual atividade?', 'Oficinas, exercícios, lazer...', 'Atividade principal.', 'star-outline'),
    },
  ]),
  choice('radio', 'socio-q25', 'Participa das atividades fora da instituição?', [
    'Sempre', 'Às vezes', 'Raramente', 'Nunca',
  ], ['checkmark-circle-outline', 'help-circle-outline', 'person-outline', 'close-outline'], [
    {
      option: 'Sempre',
      field: line('socio-q25-qual', 'Qual atividade?', 'Atividade fora da instituição', 'Atividade principal.', 'star-outline'),
    },
    {
      option: 'Às vezes',
      field: line('socio-q25-qual', 'Qual atividade?', 'Atividade fora da instituição', 'Atividade principal.', 'star-outline'),
    },
  ]),
  choice('radio', 'socio-q26', 'Costuma sair da instituição?', ['Sim', 'Não', 'Ocasionalmente'], [
    'checkmark-circle-outline', 'close-outline', 'help-circle-outline',
  ]),
  line(
    'socio-q27',
    'Se pudesse descrever "felicidade" em uma única palavra, qual seria?',
    'Uma palavra',
    'Resposta livre.',
    'happy-outline',
  ),
];

/** Include conditional questions nested inside reveal fields. */
function collectFieldIds(fields: readonly DemoField[], ids = new Set<string>()): Set<string> {
  for (const field of fields) {
    ids.add(field.id);
    if (field.kind === 'radio' || field.kind === 'check') {
      for (const reveal of field.reveals ?? []) collectFieldIds([reveal.field], ids);
    }
  }
  return ids;
}

/** Testable guarantee that the presentation did not drop a catalog question. */
export function presentationCoversCatalog(): boolean {
  const catalogIds = sociodemographicQuestions.map(question => question.id);
  const presented = collectFieldIds(sociodemographicPresentation);
  return catalogIds.every(id => presented.has(id))
    && new Set(catalogIds).size === catalogIds.length;
}
