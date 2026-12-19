const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

const buildTaskStats = async (userObjectId) => {
  const [facetResult] = await Task.aggregate([
    { $match: { user: userObjectId } },
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        totalCount: [{ $count: "total" }],
      },
    },
  ]);

  const statusCounts = {
    pending: 0,
    "in-progress": 0,
    completed: 0,
    total: facetResult?.totalCount?.[0]?.total || 0,
  };

  for (const row of facetResult?.byStatus || []) {
    if (row._id in statusCounts) {
      statusCounts[row._id] = row.count;
    }
  }

  const priorityCounts = {
    low: 0,
    medium: 0,
    high: 0,
  };

  for (const row of facetResult?.byPriority || []) {
    if (row._id in priorityCounts) {
      priorityCounts[row._id] = row.count;
    }
  }

  return {
    total: statusCounts.total,
    statusCounts,
    priorityCounts,
  };
};

const buildSubjectBreakdown = async (userObjectId) => {
  const subjectCollection = Subject.collection.collectionName;

  return Task.aggregate([
    { $match: { user: userObjectId } },
    {
      $lookup: {
        from: subjectCollection,
        localField: "subject",
        foreignField: "_id",
        as: "subjectDoc",
      },
    },
    {
      $unwind: {
        path: "$subjectDoc",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $group: {
        _id: "$subjectDoc._id",
        name: { $first: { $ifNull: ["$subjectDoc.name", "Unassigned"] } },
        color: { $first: { $ifNull: ["$subjectDoc.color", "#64748B"] } },
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
        },
        pending: {
          $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        subjectId: "$_id",
        name: 1,
        color: 1,
        total: 1,
        completed: 1,
        pending: 1,
        completionRate: {
          $cond: [
            { $eq: ["$total", 0] },
            0,
            {
              $round: [
                { $multiply: [{ $divide: ["$completed", "$total"] }, 100] },
                1,
              ],
            },
          ],
        },
      },
    },
    { $sort: { total: -1, name: 1 } },
  ]);
};

const buildWeeklyProgress = async (userObjectId) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  return Task.aggregate([
    {
      $match: {
        user: userObjectId,
        status: "completed",
        updatedAt: { $gte: sevenDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        date: "$_id",
        count: 1,
      },
    },
    { $sort: { date: 1 } },
  ]);
};

exports.getTaskStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const data = await buildTaskStats(userObjectId);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSubjectBreakdown = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const data = await buildSubjectBreakdown(userObjectId);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getWeeklyProgress = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const data = await buildWeeklyProgress(userObjectId);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);

    const [taskStats, subjectBreakdown, weeklyProgress] = await Promise.all([
      buildTaskStats(userObjectId),
      buildSubjectBreakdown(userObjectId),
      buildWeeklyProgress(userObjectId),
    ]);

    res.status(200).json({
      success: true,
      data: {
        statusCounts: taskStats.statusCounts,
        priorityCounts: taskStats.priorityCounts,
        total: taskStats.total,
        subjectBreakdown,
        weeklyProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};
