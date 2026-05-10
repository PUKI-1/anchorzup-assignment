-- Run this script against your SQL Server instance
-- Example: sqlcmd -S localhost\SQLEXPRESS -E -i schema.sql
-- Or open in SSMS and execute

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'content_filter')
BEGIN
    CREATE DATABASE content_filter;
END
GO

USE content_filter;
GO

IF OBJECT_ID('dbo.Rules', 'U') IS NULL
BEGIN
    CREATE TABLE Rules (
        Id          INT           PRIMARY KEY IDENTITY(1,1),
        Keyword     NVARCHAR(255) NOT NULL,
        MatchType   NVARCHAR(20)  NOT NULL,
        ActionType  NVARCHAR(20)  NOT NULL,
        Color       NVARCHAR(50)  NULL,
        TooltipText NVARCHAR(255) NULL,
        IsEnabled   BIT           NOT NULL DEFAULT 1,
        CreatedAt   DATETIME      NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Table Rules created.';
END
ELSE
BEGIN
    PRINT 'Table Rules already exists.';
END
GO
