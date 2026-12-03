import { dbconn } from "./db.js";

async function createBookmark(req, res) {
  let transactionConn;
  try {
    transactionConn = await dbconn.getConnection();
    await transactionConn.beginTransaction();

    const data = req.body;
    let tagsArray = [];
    if (data.tags) tagsArray = data.tags;

    await transactionConn.query(
      `
            insert into bookmarks(title, url, tags)
            values(?, ?, ?);
            `,
      [data.title, data.url, JSON.stringify(tagsArray)],
    );

    await transactionConn.commit();

    return res.status(201).json({
      message: "bookmark Created",
      error: null,
    });
  } catch (error) {
    if (transactionConn) await transactionConn.rollback();
    console.log("createBookmark (controller) error" + error);
    return res.status(500).json({
      message: "bookmark not created",
      error: "Internal Server Error",
    });
  } finally {
    if (transactionConn) transactionConn.release();
  }
}

async function getAllBookmarks(req, res) {
  try {
    const { tag, search } = req.query;

    let query = "select id, title, url, tags from bookmarks";
    const conditions = [];
    const values = [];

    if (tag) {
      conditions.push("JSON_CONTAINS(tags, ?)");
      values.push(JSON.stringify(tag));
    }

    if (search) {
      conditions.push("lower(title) like ?");
      values.push(`%${search.toLowerCase()}%`);
    }

    if (conditions.length > 0) {
      query += " where " + conditions.join(" and ");
    }

    const [response] = await dbconn.query(query, values);

    return res.status(200).json({
      data: response,
      message: `${response.length} bookmarks found`,
      error: null,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      data: null,
      message: `Unable to Retrive Bookmarks`,
      error: "Internal Server Error",
    });
  }
}

async function getThisBookmark(req, res) {
  try {
    const id = req.params.id;

    if (!id)
      return res.status(404).json({
        data: null,
        message: "no bookmark fetched 1",
        error: "No id Given",
      });

    const [response] = await dbconn.query(
      `select title, url, tags from bookmarks where id = ?`,
      [id],
    );

    if (!response || response.length === 0)
      return res.status(404).json({
        data: null,
        message: "no bookmark fetched 2",
        error: "id dosent exist",
      });

    return res.status(200).json({
      data: response,
      message: "1 bookmark fetched",
      error: null,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      data: null,
      message: "no bookmarks fetched",
      error: "Internal Server Error",
    });
  }
}

async function updateThisBookmark(req, res) {
  let transactionConn;
  try {
    const data = req.body;
    const id = req.params.id;

    if (!id)
      return res.status(404).json({
        message: "no bookmark updated",
        error: "No id Given",
      });

    transactionConn = await dbconn.getConnection();
    await transactionConn.beginTransaction();

    let tagsArray = [];
    if (data.tags) tagsArray = data.tags;

    const [result] = await transactionConn.query(
      "update bookmarks set title = ? , url = ? , tags = ? where id = ?",
      [data.title, data.url, JSON.stringify(tagsArray), id],
    );

    if (result.affectedRows === 0) {
      await transactionConn.rollback();
      return res.status(404).json({
        message: "no bookmark updated",
        error: "id doent exist",
      });
    }

    await transactionConn.commit();
    return res.status(200).json({
      message: `bookmark ${id} updated`,
      error: null,
    });
  } catch (error) {
    console.log(error);
    if (transactionConn) await transactionConn.rollback();
    return res.status(500).json({
      message: "no bookmark updated",
      error: "internal server Error",
    });
  } finally {
    if (transactionConn) transactionConn.release();
  }
}

async function deleteThisBookMark(req, res) {
  let transactionConn;
  try {
    transactionConn = await dbconn.getConnection();
    await transactionConn.beginTransaction();

    const id = req.params.id;
    if (!id) {
      await transactionConn.rollback();
      return res.status(404).json({
        message: "no bookmark updated",
        error: "No id Given",
      });
    }

    const [result] = await transactionConn.query(
      `delete from bookmarks where id = ?`,
      [id],
    );

    if (result.affectedRows === 0) {
      await transactionConn.rollback();
      return res.status(404).json({
        message: "no bookmark updated",
        error: "id doent exist",
      });
    }

    await transactionConn.commit();
    return res.status(200).json({
      message: `bookmark ${id} deleted`,
      error: null,
    });
  } catch (error) {
    console.log(error);
    if (transactionConn) await transactionConn.rollback();
    return res.status(500).json({
      message: "no bookmark updated",
      error: "internal server Error",
    });
  } finally {
    if (transactionConn) transactionConn.release();
  }
}

export {
  createBookmark,
  getAllBookmarks,
  getThisBookmark,
  updateThisBookmark,
  deleteThisBookMark,
};
