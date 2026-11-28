package com.campusmap.routing;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

//Class for handling bookmark-related API endpoints, modeled off of ClassController.java
@RestController
public class BookmarkController {
    
    private final JdbcTemplate jdbc;

    public BookmarkController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    //Method for handling GET requests to retrieve a user's bookmarks
    @GetMapping("/api/bookmarks")
    public ResponseEntity<List<String>> getBookmarks(Principal principal) {

        if (principal == null) {
                return ResponseEntity.status(401).build();
        }

        //SQL query to find all bookmarks associated with the given user
        String sql = "SELECT b.marker_id FROM saved_bookmarks AS b " + 
                     "JOIN users AS u ON u.id = b.user_id " + 
                     "WHERE u.username = ?"; 

        List<String> bookmarks = jdbc.query(
            sql,
            (row, rowNumber) -> row.getString("marker_id"),
            principal.getName()      
        );

        return ResponseEntity.ok(bookmarks);
    } 

    //Method for handling POST requests to insert a bookmark into the db
    @PostMapping("/api/bookmarks")
    public ResponseEntity<Void> addBookmark(@RequestBody BookmarkRequest request, Principal principal) {
        
        if (principal == null) {
           return ResponseEntity.status(401).build();
        }

        //Make sure the marker is valid
        if (request == null || 
                request.markerId() == null ||
                request.markerId().isBlank() ||
                request.markerId().length() > 255
            ) {

            return ResponseEntity.badRequest().build();
        }

        //Find the userId corresponding to the given username
        String sql = "SELECT id FROM users WHERE username = ?";

        List<Long> userIds = jdbc.query(
            sql,
            (row, rowNumber) -> row.getLong("id"),
            principal.getName()
        );

        if (userIds.isEmpty()) {
            return ResponseEntity.status(401).build();
        }

        long userId = userIds.get(0);

        //SQL to insert the bookmark and ignore any duplicates
        String insertSql = "INSERT IGNORE INTO saved_bookmarks (user_id, marker_id) VALUES (?, ?)";

        int rowsInserted = jdbc.update(
            insertSql,
            userId,
            request.markerId()
        );

        // Return 201 if inserted, or 200 if it already existed
        if (rowsInserted == 1) {
            return ResponseEntity.status(HttpStatus.CREATED).build();
        }

        return ResponseEntity.ok().build();
    }

    //Method for handling DELETE requests to remove a bookmark
    @DeleteMapping ("/api/bookmarks/{markerId}")
    public ResponseEntity<Void> deleteBookmark(@PathVariable String markerId, Principal principal) {

        if (principal == null) {
            return ResponseEntity.status(401).build();
        }

        //Make sure the marker is valid
        if (markerId == null ||
                markerId.isBlank() ||
                markerId.length() > 255) {

            return ResponseEntity.badRequest().build();
        }

        //Find the userId corresponding to the given username
        String sql = "SELECT id FROM users WHERE username = ?";

        List<Long> userIds = jdbc.query(
            sql,
            (row, rowNumber) -> row.getLong("id"),
            principal.getName()
        );

        if (userIds.isEmpty()) {
            return ResponseEntity.status(401).build();
        }

        long userId = userIds.get(0);

        // Delete the bookmark belonging to this user and marker
        String deleteSql =
            "DELETE FROM saved_bookmarks WHERE user_id = ? AND marker_id = ?";

        jdbc.update(deleteSql, userId, markerId);

        return ResponseEntity.noContent().build();
    }
}
