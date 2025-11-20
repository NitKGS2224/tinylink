

const LinkModel = require('../models/linkModel'); // Mongoose model
const { validateUrl, validateCode } = require('../utils/validation');
const { generateCode } = require('../utils/codeGenerator');

class LinkController {

  static async create(req, res, next) {
    try {
      const { url, customCode } = req.body;

   
      if (!url || !validateUrl(url)) {
        return res.status(400).json({ error: 'Invalid URL format' });
      }

      let code;
      if (customCode) {
        if (!validateCode(customCode)) {
          return res.status(400).json({ 
            error: 'Code must be 6-8 alphanumeric characters [A-Za-z0-9]' 
          });
        }
    
        const exists = await LinkModel.codeExists(customCode);
        if (exists) {
          return res.status(409).json({ error: 'Code already exists' });
        }
        
        code = customCode;
      } else {
       
        code = await generateUniqueCode();
      }

      const link = await LinkModel.create(code, url);
      
      res.status(201).json({
        code: link.code,
        url: link.url,
        shortUrl: `${process.env.BASE_URL}/${link.code}`,
        clicks: link.clicks,
        createdAt: link.created_at
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(req, res, next) {
    try {
      const links = await LinkModel.findAll();
      
      const formattedLinks = links.map(link => ({
        code: link.code,
        url: link.url,
        shortUrl: `${process.env.BASE_URL}/${link.code}`,
        clicks: link.clicks,
        lastClicked: link.last_clicked,
        createdAt: link.created_at
      }));

      res.status(200).json(formattedLinks);
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req, res, next) {
    try {
      const { code } = req.params;
      const link = await LinkModel.findByCode(code);

      if (!link) {
        return res.status(404).json({ error: 'Link not found' });
      }

      res.status(200).json({
        code: link.code,
        url: link.url,
        shortUrl: `${process.env.BASE_URL}/${link.code}`,
        clicks: link.clicks,
        lastClicked: link.last_clicked,
        createdAt: link.created_at
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const { code } = req.params;
      const deleted = await LinkModel.delete(code);

      if (!deleted) {
        return res.status(404).json({ error: 'Link not found' });
      }

      res.status(200).json({ 
        message: 'Link deleted successfully',
        code: deleted.code 
      });
    } catch (error) {
      next(error);
    }
  }

  static async redirect(req, res, next) {
    try {
      const { code } = req.params;
      const link = await LinkModel.findByCode(code);

      if (!link) {
        return res.status(404).send('Link not found');
      }

      LinkModel.incrementClicks(code).catch(err => 
        console.error('Error incrementing clicks:', err)
      );

 
      res.redirect(302, link.url);
    } catch (error) {
      next(error);
    }
  }
}

async function generateUniqueCode() {
  let code;
  let exists = true;
  let attempts = 0;
  const maxAttempts = 10;

  while (exists && attempts < maxAttempts) {
    code = generateCode();
    exists = await LinkModel.codeExists(code);
    attempts++;
  }

  if (exists) {
    throw new Error('Failed to generate unique code');
  }

  return code;
}

module.exports = LinkController;
