import "server-only";
import ListJobs from "./ListJobs";
import { getDB } from '@/database';
import { filterJobs } from "@/utils/server/filterJobs";
import { QUEUE_SCHEMA } from "@/lib/queue";

export const metadata = {
  title: "Queue Management - Staff",
  description: "Manage and monitor pg-boss job queues",
};

export default async function Page({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const db = getDB();
  
  const page = parseInt(resolvedSearchParams.page || '1', 10);
  const pageSize = 100;
  
  // Build filter conditions
  const { whereClause, params } = filterJobs({ searchParams: resolvedSearchParams });
  
  // The JSX is built after the try/catch: React can't catch a render error from inside it.
  let jobs = [];
  let pageCount = 0;
  let stats;
  try {
    // pg-boss 12 has no archive table: a completed job stays in the job table until it is deleted.
    const tableName = `${QUEUE_SCHEMA}.job`;
    
    // Main jobs query with pagination
    const jobsQuery = `
      SELECT 
        id,
        name,
        state,
        priority,
        data,
        retry_count,
        retry_limit,
        created_on,
        started_on,
        completed_on,
        output,
        dead_letter
      FROM ${tableName}
      ${whereClause}
      ORDER BY created_on DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    
    // Count query for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM ${tableName}
      ${whereClause}
    `;
    
    // Stats query for dashboard overview
    const statsQuery = `
      SELECT 
        state,
        COUNT(*) as count
      FROM ${tableName}
      GROUP BY state
      ORDER BY count DESC
    `;
    
    // Execute queries
    const [jobsResult] = await db.sequelize.query(jobsQuery, {
      bind: [...params, pageSize, pageSize * (page - 1)]
    });
    
    const [countResult] = await db.sequelize.query(countQuery, {
      bind: params
    });
    
    const [statsResult] = await db.sequelize.query(statsQuery);
    
    // Calculate pagination
    const totalJobs = parseInt(countResult[0]?.total || 0);
    pageCount = Math.ceil(totalJobs / pageSize);
    jobs = jobsResult;
    
    // Process stats
    stats = {
      total: totalJobs,
      byState: statsResult.reduce((acc, row) => {
        acc[row.state] = parseInt(row.count);
        return acc;
      }, {}),
      currentPage: page,
      pageSize,
    };
    
  } catch (error) {
    console.error("Error fetching jobs:", error);
    
    stats = {
      total: 0,
      byState: {},
      currentPage: 1,
      pageSize,
      error: error.message
    };
  }

  return (
    <ListJobs
      jobs={jobs}
      searchParams={resolvedSearchParams}
      pageCount={pageCount}
      stats={stats}
    />
  );
}