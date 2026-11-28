package com.campusmap.routing;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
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

}
