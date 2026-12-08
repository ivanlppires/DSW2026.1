import express from 'express';
import swaggerUi from 'swagger-ui-express';
const app = express();
app.use(express.json()); // converte o corpo da requisição para JSON
const produtos = [
    { id: 1, nome: 'Liquidificador', preco: 10.99 },
    { id: 2, nome: 'Batedeira', preco: 19.99 },
    { id: 3, nome: 'Ferro de passar', preco: 5.49 }
];
/* #### CRUD PRODUTOS #### */
app.get('/produtos', (req, res) => {
    res.json(produtos);
});
app.get('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const produto = produtos.find(p => p.id === parseInt(id));
    if (produto) {
        res.json(produto);
    } else {
        res.status(404).json({ message: 'Produto não encontrado' });
    }
});
app.post('/produtos', (req, res) => {
    try {
        if (!req.body.nome || !req.body.preco) {
            return res.status(400).json({ message: 'Nome e preço são obrigatórios' });
        }
        const novoProduto = {
            id: produtos.length + 1,
            nome: req.body.nome,
            preco: req.body.preco
        };
        produtos.push(novoProduto);
        res.status(201).json(novoProduto);
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor' });
    }
});
app.put('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const { nome, preco } = req.body;
    const produto = produtos.find(p => p.id === parseInt(id));
    if (produto) {
        produto.nome = nome;
        produto.preco = preco;
        res.json(produto);
    } else {
        res.status(404).json({ message: 'Produto não encontrado' });
    }
});
app.delete('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const index = produtos.findIndex(p => p.id === parseInt(id));
    if (index !== -1) {
        produtos.splice(index, 1);
        res.status(204).send();
    } else {
        res.status(404).json({ message: 'Produto não encontrado' });
    }
});

const documentation = {
    openapi: '3.0.0',
    info: {
        title: 'API de Produtos',
        version: '1.0.0',
        description: 'API para gerenciar produtos'
    },
    paths: {
        '/produtos': {
            get: {
                summary: 'Obter todos os produtos',
                description: 'Retorna uma lista de todos os produtos disponíveis',
                responses: {
                    '200': {
                        description: 'Lista de produtos',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            id: {
                                                type: 'integer',
                                                example: 1
                                            },
                                            nome: {
                                                type: 'string',
                                                example: 'Produto A'
                                            },
                                            preco: {
                                                type: 'number',
                                                example: 10.99
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                summary: 'Criar um novo produto',
                description: 'Adiciona um novo produto à lista de produtos',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    nome: {
                                        type: 'string',
                                        example: 'Produto A'
                                    },
                                    preco: {
                                        type: 'number',
                                        example: 10.99
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    '201': {
                        description: 'Produto criado com sucesso',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: {
                                            type: 'integer',
                                            example: 1
                                        },
                                        nome: {
                                            type: 'string',
                                            example: 'Produto A'
                                        },
                                        preco: {
                                            type: 'number',
                                            example: 10.99
                                        }
                                    }
                                }
                            }
                        }
                    },
                    '400': {
                        description: 'Requisição inválida'
                    },
                    '500': {
                        description: 'Erro interno do servidor'
                    }
                }
            }
        },
        '/produtos/{id}': {
            put: {
                summary: 'Atualizar um produto existente',
                description: 'Atualiza as informações de um produto existente com base no ID fornecido',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'integer'
                        },
                        description: 'ID do produto a ser atualizado'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    nome: {
                                        type: 'string',
                                        example: 'Produto A'
                                    },
                                    preco: {
                                        type: 'number',
                                        example: 10.99
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    '200': {
                        description: 'Produto atualizado com sucesso',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: {
                                            type: 'integer',
                                            example: 1
                                        },
                                        nome: {
                                            type: 'string',
                                            example: 'Produto A'
                                        },
                                        preco: {
                                            type: 'number',
                                            example: 10.99
                                        }
                                    }
                                }
                            }
                        }
                    },
                    '404': {
                        description: 'Produto não encontrado'
                    }
                }
            },
            delete: {
                summary: 'Excluir um produto existente',
                description: 'Remove um produto existente com base no ID fornecido',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'integer'
                        },
                        description: 'ID do produto a ser excluído'
                    }
                ],
                responses: {
                    '204': {
                        description: 'Produto excluído com sucesso'
                    },
                    '404': {
                        description: 'Produto não encontrado'
                    }
                }
            },
            get: {
                summary: 'Busca um produto específico',
                description: 'Buscar um produto a partir de um ID informado',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'integer'
                        },
                        description: 'ID do produto a ser atualizado'
                    }
                ],
                responses: {
                    '200': {
                        description: 'Produto encontrado com sucesso',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: {
                                            type: 'integer',
                                            example: 1
                                        },
                                        nome: {
                                            type: 'string',
                                            example: 'Produto A'
                                        },
                                        preco: {
                                            type: 'number',
                                            example: 10.99
                                        }
                                    }
                                }
                            }
                        }
                    },
                    '404': {
                        description: 'Produto não encontrado'
                    }
                }

            }
        }
    }
}

app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentation));
app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});