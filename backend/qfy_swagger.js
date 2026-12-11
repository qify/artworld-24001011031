/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
说明：基于 OpenAPI 3.0 的接口文档，通过 swagger-ui-express 挂载在 /api-docs
*/

const qfy_swaggerUi = require('swagger-ui-express');

// 统一响应体
const qfy_ok = (qfy_desc) => ({
  description: qfy_desc || '成功',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/QfyResult' }
    }
  }
});

const qfy_bearer = [{ qfy_bearerAuth: [] }];

// 后台三实体的通用 CRUD 路径
function qfy_crud(qfy_entity, qfy_label) {
  const qfy_base = '/api/admin/' + qfy_entity;
  const qfy_idPath = qfy_base + '/{id}';
  return {
    [qfy_base]: {
      get: {
        tags: ['后台管理'],
        summary: qfy_label + '列表（分页 + 关键词）',
        security: qfy_bearer,
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'size', in: 'query', schema: { type: 'integer', default: 6 } },
          { name: 'kw', in: 'query', schema: { type: 'string' } }
        ],
        responses: { 200: qfy_ok(), 401: qfy_ok('未登录'), 403: qfy_ok('非管理员') }
      },
      post: {
        tags: ['后台管理'],
        summary: '新增' + qfy_label,
        security: qfy_bearer,
        responses: { 200: qfy_ok(), 401: qfy_ok('未登录'), 403: qfy_ok('非管理员') }
      }
    },
    [qfy_idPath]: {
      put: {
        tags: ['后台管理'],
        summary: '修改' + qfy_label,
        security: qfy_bearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: qfy_ok(), 401: qfy_ok('未登录'), 403: qfy_ok('非管理员') }
      },
      delete: {
        tags: ['后台管理'],
        summary: '删除' + qfy_label,
        security: qfy_bearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: qfy_ok(), 401: qfy_ok('未登录'), 403: qfy_ok('非管理员') }
      }
    }
  };
}

const qfy_doc = {
  openapi: '3.0.3',
  info: {
    title: '画世界 · 课程项目接口文档',
    version: '1.0.0',
    description: '姓名：齐方圆 | 学号：24001011031\n\n统一响应格式：{ code, msg, data }，code=0 表示成功。\n\n鉴权：登录后返回 token，放到请求头 Authorization: Bearer <token>。'
  },
  servers: [{ url: 'http://127.0.0.1:8031', description: '本地开发环境' }],
  components: {
    securitySchemes: {
      qfy_bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'token' }
    },
    schemas: {
      QfyResult: {
        type: 'object',
        properties: {
          code: { type: 'integer', example: 0 },
          msg: { type: 'string', example: '成功' },
          data: { type: 'object', nullable: true }
        }
      }
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['系统'],
        summary: '服务健康检查',
        responses: { 200: qfy_ok('服务正常') }
      }
    },
    '/api/db/connect': {
      post: {
        tags: ['系统'],
        summary: 'MySQL 连接测试',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { username: { type: 'string', example: 'root' }, password: { type: 'string' } }
              }
            }
          }
        },
        responses: { 200: qfy_ok('连接成功') }
      }
    },
    '/api/user/register': {
      post: {
        tags: ['用户'],
        summary: '注册',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'xingrui' },
                  password: { type: 'string', example: '123456' },
                  nickname: { type: 'string', example: '星瑞羽笑' }
                }
              }
            }
          }
        },
        responses: { 200: qfy_ok('注册成功') }
      }
    },
    '/api/user/login': {
      post: {
        tags: ['用户'],
        summary: '登录（返回 token 与角色）',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'qfy' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: { 200: qfy_ok('登录成功，data.token 为令牌，data.user.qfy_role 为角色') }
      }
    },
    '/api/user/me': {
      get: {
        tags: ['用户'],
        summary: '当前登录用户信息',
        security: qfy_bearer,
        responses: { 200: qfy_ok(), 401: qfy_ok('未登录') }
      }
    },
    '/api/gallery': {
      get: {
        tags: ['作品'],
        summary: '作品列表（分页）',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'size', in: 'query', schema: { type: 'integer', default: 10 } }
        ],
        responses: { 200: qfy_ok('作品数组') }
      }
    },
    '/api/gallery/search': {
      get: {
        tags: ['作品'],
        summary: '作品搜索',
        parameters: [{ name: 'kw', in: 'query', required: true, schema: { type: 'string', example: '银蓝' } }],
        responses: { 200: qfy_ok('匹配结果') }
      }
    },
    '/api/gallery/detail': {
      get: {
        tags: ['作品'],
        summary: '作品详情',
        parameters: [{ name: 'id', in: 'query', required: true, schema: { type: 'integer', example: 21 } }],
        responses: { 200: qfy_ok('单条作品') }
      }
    },
    '/api/news': {
      get: { tags: ['资讯'], summary: '资讯列表', responses: { 200: qfy_ok('资讯数组') } }
    },
    '/api/comment': {
      get: {
        tags: ['评论'],
        summary: '某作品的评论列表',
        parameters: [{ name: 'gallery_id', in: 'query', required: true, schema: { type: 'integer', example: 21 } }],
        responses: { 200: qfy_ok('评论数组') }
      },
      post: {
        tags: ['评论'],
        summary: '发表评论（需登录）',
        security: qfy_bearer,
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  qfy_gallery_id: { type: 'integer', example: 21 },
                  qfy_content: { type: 'string', example: '配色很舒服' }
                }
              }
            }
          }
        },
        responses: { 200: qfy_ok('评论创建成功'), 401: qfy_ok('未登录') }
      }
    },
    '/api/admin/stat/overview': {
      get: {
        tags: ['后台管理'],
        summary: '仪表盘统计（作品 / 资讯 / 用户 / 互动）',
        security: qfy_bearer,
        responses: { 200: qfy_ok('四项统计 + 图表数据'), 403: qfy_ok('非管理员') }
      }
    },
    ...qfy_crud('works', '作品'),
    ...qfy_crud('news', '资讯'),
    ...qfy_crud('users', '用户'),
    '/api/ai/sessions': {
      get: { tags: ['AI'], summary: '会话列表', security: qfy_bearer, responses: { 200: qfy_ok() } },
      post: { tags: ['AI'], summary: '新建会话', security: qfy_bearer, responses: { 200: qfy_ok() } }
    },
    '/api/ai/chat/stream': {
      post: {
        tags: ['AI'],
        summary: 'AI 陪画（SSE 流式输出）',
        security: qfy_bearer,
        responses: { 200: { description: 'text/event-stream 逐字返回' } }
      }
    },
    '/api/kb/documents': {
      get: { tags: ['AI'], summary: '知识库文档列表', responses: { 200: qfy_ok() } },
      post: { tags: ['AI'], summary: '新增文档', responses: { 200: qfy_ok() } }
    },
    '/api/kb/upload': {
      post: { tags: ['AI'], summary: '上传并解析文档（切片入库）', responses: { 200: qfy_ok() } }
    },
    '/api/kb/ask': {
      post: { tags: ['AI'], summary: '知识库检索问答（RAG）', responses: { 200: qfy_ok() } }
    },
    '/api/vision': {
      post: { tags: ['AI'], summary: '作品识别（图片理解）', responses: { 200: qfy_ok() } }
    },
    '/api/asr': {
      post: { tags: ['AI'], summary: '语音识别（音频转文字）', responses: { 200: qfy_ok() } }
    },
    '/api/service': {
      post: { tags: ['AI'], summary: '在线客服答复', responses: { 200: qfy_ok() } }
    }
  }
};

// 允许从 /api-docs 直接以 JSON 形式查看原始文档
qfy_doc.paths['/api/health'].get.tags = ['系统'];

module.exports = {
  qfy_ui: qfy_swaggerUi,
  qfy_doc: qfy_doc
};
