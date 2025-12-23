# Schema do Banco de Dados (LocalStorage)

Este documento descreve a estrutura de dados utilizada pelo **TaskFlow Pro**. O sistema utiliza uma arquitetura de estado centralizada persistida no `localStorage` do navegador sob a chave `taskflow_pro_state_v4`.

## 1. Estratégia de Persistência
Os dados são armazenados como uma string JSON única. Toda vez que o estado da aplicação muda (adição de projeto, conclusão de tarefa, novo insight), o snapshot completo é serializado e salvo.

- **Chave**: `taskflow_pro_state_v4`
- **Formato**: JSON Document

## 2. Entidades

### `Project` (Projeto)
Representa o nível mais alto da hierarquia.
| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único (nanoid/random). |
| `name` | `string` | Nome de exibição do projeto. |
| `color` | `string` | Classe Tailwind para identificação visual (ex: `bg-blue-500`). |
| `description` | `string` | Meta-descrição opcional. |
| `insights` | `Insight[]` | Coleção de blocos de anotações técnicas. |
| `createdAt` | `number` | Timestamp da criação. |

### `Task` (Tarefa)
Itens de ação vinculados a um projeto.
| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único. |
| `projectId` | `string` | FK: Referência ao `id` do projeto pai. |
| `title` | `string` | Texto da tarefa. |
| `completed` | `boolean` | Status de conclusão. |
| `priority` | `string` | Nível: `low`, `medium`, `high`. |
| `createdAt` | `number` | Timestamp da criação. |

### `Insight` (Bloco de Informação)
Anotações independentes dentro de um projeto.
| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único. |
| `title` | `string` | Nome descritivo do bloco. |
| `content` | `string` | Conteúdo (suporta Markdown e Raw Text). |
| `createdAt` | `number` | Timestamp da criação. |

## 3. Exemplo de Estrutura JSON (Snapshot)

```json
{
  "projects": [
    {
      "id": "p1a2b3c",
      "name": "App Mobile",
      "color": "bg-indigo-500",
      "description": "",
      "insights": [
        {
          "id": "i9z8x7",
          "title": "Endpoints de Auth",
          "content": "POST /login\nGET /me",
          "createdAt": 1715520000000
        }
      ],
      "createdAt": 1715510000000
    }
  ],
  "tasks": [
    {
      "id": "t1r2e3",
      "projectId": "p1a2b3c",
      "title": "Configurar Firebase",
      "completed": false,
      "priority": "high",
      "createdAt": 1715510500000
    }
  ],
  "activeProjectId": "p1a2b3c"
}
```

## 4. Relacionamentos
- **Projeto (1) : (N) Tarefas**: Relacionamento via `Task.projectId`.
- **Projeto (1) : (N) Insights**: Relacionamento por composição (Insights são embutidos no objeto Project).

## 5. Manutenção e Migração
Ao alterar a versão do Schema (ex: de `v3` para `v4`), a chave `STORAGE_KEY` no `App.tsx` deve ser atualizada para evitar conflitos de tipos com dados legados.
