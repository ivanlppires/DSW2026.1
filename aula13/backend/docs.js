// A mesma documentação OpenAPI da aula 12, agora num arquivo separado
// e com as rotas começando em /api.
const produto = {
    type: 'object',
    properties: {
        id: { type: 'integer', example: 1 },
        nome: { type: 'string', example: 'Liquidificador' },
        preco: { type: 'number', example: 10.99 }
    }
};
const novoProduto = {
    type: 'object',
    required: ['nome', 'preco'],
    properties: {
        nome: { type: 'string', example: 'Cafeteira' },
        preco: { type: 'number', example: 89.9 }
    }
};
const parametroId = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const json = (schema) => ({ 'application/json': { schema } });

export default {
    openapi: '3.0.0',
    info: {
        title: 'API de Produtos',
        version: '1.0.0',
        description: 'API da aula 12, publicada numa VPS'
    },
    paths: {
        '/api/produtos': {
            get: {
                summary: 'Listar todos os produtos',
                responses: { 200: { description: 'Lista de produtos', content: json({ type: 'array', items: produto }) } }
            },
            post: {
                summary: 'Criar um produto',
                requestBody: { required: true, content: json(novoProduto) },
                responses: {
                    201: { description: 'Produto criado', content: json(produto) },
                    400: { description: 'Requisição inválida' }
                }
            }
        },
        '/api/produtos/{id}': {
            get: {
                summary: 'Buscar um produto pelo id',
                parameters: [parametroId],
                responses: { 200: { description: 'Produto encontrado', content: json(produto) }, 404: { description: 'Produto não encontrado' } }
            },
            put: {
                summary: 'Atualizar um produto',
                parameters: [parametroId],
                requestBody: { required: true, content: json(novoProduto) },
                responses: { 200: { description: 'Produto atualizado', content: json(produto) }, 404: { description: 'Produto não encontrado' } }
            },
            delete: {
                summary: 'Excluir um produto',
                parameters: [parametroId],
                responses: { 204: { description: 'Produto excluído' }, 404: { description: 'Produto não encontrado' } }
            }
        }
    }
};
