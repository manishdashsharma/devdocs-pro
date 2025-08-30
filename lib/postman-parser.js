export class PostmanParser {
  static validate(jsonData) {
    try {
      if (!jsonData || typeof jsonData !== 'object') {
        throw new Error('Invalid JSON data')
      }

      if (!jsonData.info) {
        throw new Error('Collection must have an info object')
      }

      if (!jsonData.info.name || typeof jsonData.info.name !== 'string') {
        throw new Error('Collection must have a valid name')
      }

      if (!jsonData.item || !Array.isArray(jsonData.item)) {
        throw new Error('Collection must have items array')
      }

      if (jsonData.item.length === 0) {
        throw new Error('Collection must contain at least one item')
      }

      return {
        valid: true,
        message: 'Valid Postman collection'
      }
    } catch (error) {
      return {
        valid: false,
        message: error.message
      }
    }
  }

  static extractMetadata(jsonData) {
    const validation = this.validate(jsonData)
    if (!validation.valid) {
      throw new Error(validation.message)
    }

    const info = jsonData.info || {}
    const items = jsonData.item || []
    
    return {
      name: info.name,
      description: info.description || '',
      version: info.version || '1.0.0',
      schema: info.schema || '',
      requestCount: this.countRequests(items),
      folderCount: this.countFolders(items),
      hasAuth: this.hasAuthentication(jsonData),
      hasVariables: this.hasVariables(jsonData),
      hasTests: this.hasTests(items),
      hasPreRequestScripts: this.hasPreRequestScripts(items)
    }
  }

  static countRequests(items, count = 0) {
    for (const item of items) {
      if (item.request) {
        count++
      } else if (item.item && Array.isArray(item.item)) {
        count = this.countRequests(item.item, count)
      }
    }
    return count
  }

  static countFolders(items, count = 0) {
    for (const item of items) {
      if (item.item && Array.isArray(item.item)) {
        count++
        count = this.countFolders(item.item, count)
      }
    }
    return count
  }

  static hasAuthentication(jsonData) {
    if (jsonData.auth) return true
    
    const hasAuthInItems = (items) => {
      for (const item of items) {
        if (item.request && item.request.auth) return true
        if (item.item && hasAuthInItems(item.item)) return true
      }
      return false
    }

    return hasAuthInItems(jsonData.item || [])
  }

  static hasVariables(jsonData) {
    return !!(jsonData.variable && Array.isArray(jsonData.variable) && jsonData.variable.length > 0)
  }

  static hasTests(items) {
    for (const item of items) {
      if (item.event) {
        const hasTest = item.event.some(event => event.listen === 'test')
        if (hasTest) return true
      }
      if (item.item && this.hasTests(item.item)) return true
    }
    return false
  }

  static hasPreRequestScripts(items) {
    for (const item of items) {
      if (item.event) {
        const hasPreRequest = item.event.some(event => event.listen === 'prerequest')
        if (hasPreRequest) return true
      }
      if (item.item && this.hasPreRequestScripts(item.item)) return true
    }
    return false
  }

  static generateStructure(jsonData) {
    const validation = this.validate(jsonData)
    if (!validation.valid) {
      throw new Error(validation.message)
    }

    const parseItems = (items, depth = 0) => {
      return items.map(item => {
        if (item.request) {
          return {
            type: 'request',
            name: item.name,
            method: item.request.method,
            url: this.parseUrl(item.request.url),
            headers: this.parseHeaders(item.request.header),
            body: this.parseBody(item.request.body),
            auth: item.request.auth || null,
            events: item.event || [],
            depth
          }
        } else if (item.item) {
          return {
            type: 'folder',
            name: item.name,
            description: item.description || '',
            auth: item.auth || null,
            events: item.event || [],
            items: parseItems(item.item, depth + 1),
            depth
          }
        }
        return null
      }).filter(Boolean)
    }

    return {
      info: jsonData.info,
      variables: jsonData.variable || [],
      auth: jsonData.auth || null,
      items: parseItems(jsonData.item || [])
    }
  }

  static parseUrl(url) {
    if (typeof url === 'string') {
      return { raw: url, host: [], path: [], query: [] }
    }
    
    return {
      raw: url.raw || '',
      protocol: url.protocol || 'https',
      host: Array.isArray(url.host) ? url.host : (url.host ? [url.host] : []),
      port: url.port || null,
      path: Array.isArray(url.path) ? url.path : (url.path ? [url.path] : []),
      query: Array.isArray(url.query) ? url.query : []
    }
  }

  static parseHeaders(headers) {
    if (!Array.isArray(headers)) return []
    
    return headers.map(header => ({
      key: header.key || '',
      value: header.value || '',
      description: header.description || '',
      disabled: header.disabled || false
    }))
  }

  static parseBody(body) {
    if (!body) return null

    return {
      mode: body.mode || 'none',
      raw: body.raw || '',
      urlencoded: body.urlencoded || [],
      formdata: body.formdata || [],
      file: body.file || null,
      graphql: body.graphql || null,
      options: body.options || {}
    }
  }

  static generateDocumentationData(jsonData) {
    const structure = this.generateStructure(jsonData)
    const metadata = this.extractMetadata(jsonData)

    return {
      metadata,
      structure,
      generatedAt: new Date().toISOString(),
      version: '1.0.0'
    }
  }

  static extractRequestExamples(request) {
    const examples = []
    
    if (request.response && Array.isArray(request.response)) {
      request.response.forEach((response, index) => {
        examples.push({
          name: response.name || `Example ${index + 1}`,
          status: response.status || 'OK',
          code: response.code || 200,
          headers: response.header || [],
          body: response.body || '',
          responseTime: response.responseTime || null
        })
      })
    }

    return examples
  }

  static sanitizeForWeb(jsonData) {
    const sanitized = JSON.parse(JSON.stringify(jsonData))
    
    const removeSecrets = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map(removeSecrets)
      } else if (obj && typeof obj === 'object') {
        const cleaned = {}
        for (const [key, value] of Object.entries(obj)) {
          const lowerKey = key.toLowerCase()
          if (lowerKey.includes('secret') || 
              lowerKey.includes('password') || 
              lowerKey.includes('token') ||
              lowerKey.includes('key')) {
            cleaned[key] = '[HIDDEN]'
          } else {
            cleaned[key] = removeSecrets(value)
          }
        }
        return cleaned
      }
      return obj
    }

    return removeSecrets(sanitized)
  }
}